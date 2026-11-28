import type { Context, Next } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { calculateLevelInfo } from '@query/shared-types';
import type { AuthUser, UserRole } from '@query/shared-types';
import type { Env, AppVariables } from '../types';
import { generateId, generateRandomHex, sha256Hex } from '../auth/crypto';

export const SESSION_COOKIE_NAME = 'query_session';

export function isProductionEnv(env: Env, reqUrl: string): boolean {
  if (env.ENVIRONMENT === 'production') return true;
  return reqUrl.startsWith('https://');
}

export async function createSession(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  userId: string
): Promise<{ sessionId: string; expiresAt: string; lastActiveAt: string }> {
  const ttlSeconds = Number(c.env.SESSION_TTL_SECONDS ?? '7200'); // 2 hours default for shared school PCs
  const rawToken = generateRandomHex(32);
  const tokenHash = await sha256Hex(rawToken);
  const sessionId = generateId('sess');

  const now = new Date();
  const expires = new Date(now.getTime() + ttlSeconds * 1000);
  const nowIso = now.toISOString();
  const expiresIso = expires.toISOString();

  const userAgent = (c.req.header('User-Agent') ?? '').slice(0, 200);
  const ip = c.req.header('CF-Connecting-IP') ?? 'local';
  const ipHash = await sha256Hex(ip);

  await c.env.DB.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, user_agent, ip_hash, created_at, last_active_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(sessionId, userId, tokenHash, userAgent, ipHash, nowIso, nowIso, expiresIso)
    .run();

  const isProd = isProductionEnv(c.env, c.req.url);

  // Shared-device safety: session cookie (no persistent maxAge beyond short session TTL),
  // HttpOnly prevents JS token theft, Secure + SameSite=None required for cross-site GH Pages -> Worker
  setCookie(c, SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'None' : 'Lax',
    path: '/',
    maxAge: ttlSeconds,
  });

  return { sessionId, expiresAt: expiresIso, lastActiveAt: nowIso };
}

export async function revokeCurrentSession(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  clearCookie = true
): Promise<void> {
  const rawToken = getCookie(c, SESSION_COOKIE_NAME);
  if (rawToken) {
    const tokenHash = await sha256Hex(rawToken);
    await c.env.DB.prepare(
      `UPDATE sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL`
    )
      .bind(new Date().toISOString(), tokenHash)
      .run();
  }

  if (clearCookie) {
    const isProd = isProductionEnv(c.env, c.req.url);
    deleteCookie(c, SESSION_COOKIE_NAME, {
      path: '/',
      secure: isProd,
      sameSite: isProd ? 'None' : 'Lax',
    });
  }
}

export async function loadAuthUserById(db: D1Database, userId: string): Promise<AuthUser | null> {
  const row = await db
    .prepare(
      `SELECT
        u.id, u.username, u.role, u.must_change_password, u.is_active, u.created_at,
        p.display_name, p.total_xp, p.level, p.story_ending,
        ds.current_streak, ds.longest_streak,
        cm.class_id, cl.name AS class_name
      FROM users u
      JOIN profiles p ON p.user_id = u.id
      LEFT JOIN daily_streaks ds ON ds.user_id = u.id
      LEFT JOIN class_members cm ON cm.user_id = u.id
      LEFT JOIN classes cl ON cl.id = cm.class_id
      WHERE u.id = ? AND u.is_active = 1
      LIMIT 1`
    )
    .bind(userId)
    .first<{
      id: string;
      username: string;
      role: UserRole;
      must_change_password: number;
      is_active: number;
      created_at: string;
      display_name: string;
      total_xp: number;
      level: number;
      story_ending: string | null;
      current_streak: number | null;
      longest_streak: number | null;
      class_id: string | null;
      class_name: string | null;
    }>();

  if (!row) return null;
  const levelInfo = calculateLevelInfo(row.total_xp);

  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    mustChangePassword: row.must_change_password === 1,
    classId: row.class_id ?? null,
    className: row.class_name ?? null,
    totalXp: row.total_xp,
    level: levelInfo.level,
    rankTitle: levelInfo.rank.title,
    currentStreak: row.current_streak ?? 0,
    longestStreak: row.longest_streak ?? 0,
    storyEnding: row.story_ending ?? null,
    createdAt: row.created_at,
  };
}

export async function requireAuth(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  next: Next
) {
  const rawToken = getCookie(c, SESSION_COOKIE_NAME);
  if (!rawToken) {
    return c.json({ error: 'Authentication required.' }, 401);
  }

  const tokenHash = await sha256Hex(rawToken);
  const sess = await c.env.DB.prepare(
    `SELECT id, user_id, last_active_at, expires_at, revoked_at
     FROM sessions WHERE token_hash = ? LIMIT 1`
  )
    .bind(tokenHash)
    .first<{
      id: string;
      user_id: string;
      last_active_at: string;
      expires_at: string;
      revoked_at: string | null;
    }>();

  if (!sess || sess.revoked_at) {
    return c.json({ error: 'Session is invalid or revoked. Please sign in again.' }, 401);
  }

  const now = Date.now();
  const expiresAtMs = Date.parse(sess.expires_at);
  const lastActiveMs = Date.parse(sess.last_active_at);
  const idleLimitMs = Number(c.env.SESSION_IDLE_SECONDS ?? '1800') * 1000;

  if (now >= expiresAtMs || now - lastActiveMs > idleLimitMs) {
    await c.env.DB.prepare(`UPDATE sessions SET revoked_at = ? WHERE id = ?`)
      .bind(new Date().toISOString(), sess.id)
      .run();
    return c.json({ error: 'Session expired due to inactivity. Please sign in again.' }, 401);
  }

  const user = await loadAuthUserById(c.env.DB, sess.user_id);
  if (!user) {
    return c.json({ error: 'Account not found or inactive.' }, 401);
  }

  const nowIso = new Date().toISOString();
  await c.env.DB.prepare(`UPDATE sessions SET last_active_at = ? WHERE id = ?`)
    .bind(nowIso, sess.id)
    .run();

  c.set('user', user);
  c.set('session', {
    sessionId: sess.id,
    expiresAt: sess.expires_at,
    lastActiveAt: nowIso,
  });

  await next();
}

export async function requireTeacher(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  next: Next
) {
  const user = c.get('user');
  if (!user || (user.role !== 'teacher' && user.role !== 'admin')) {
    return c.json({ error: 'Teacher or administrator authorization required.' }, 403);
  }
  await next();
}
