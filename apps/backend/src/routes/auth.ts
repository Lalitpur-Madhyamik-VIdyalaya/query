import { Hono } from 'hono';
import type { Env, AppVariables } from '../types';
import { generateId, hashPassword, verifyPassword } from '../auth/crypto';
import {
  createSession,
  loadAuthUserById,
  requireAuth,
  revokeCurrentSession,
} from '../middleware/auth';
import { rateLimit } from '../middleware/security';
import { logAudit } from '../services/audit';

export const authRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

const authRateLimit = rateLimit({
  keyPrefix: 'auth',
  maxRequests: 25,
  windowMs: 60_000,
});

// POST /api/auth/login
authRoutes.post('/login', authRateLimit, async (c) => {
  const body = await c.req
    .json<{ username?: string; password?: string }>()
    .catch(() => ({}) as { username?: string; password?: string });
  const username = (body.username ?? '').trim().toLowerCase();
  const password = body.password ?? '';

  if (!username || !password) {
    return c.json({ error: 'Username and password are required.' }, 400);
  }

  const userRow = await c.env.DB.prepare(
    `SELECT id, username, password_hash, role, is_active FROM users WHERE LOWER(username) = ? LIMIT 1`
  )
    .bind(username)
    .first<{
      id: string;
      username: string;
      password_hash: string;
      role: string;
      is_active: number;
    }>();

  if (!userRow || userRow.is_active !== 1) {
    return c.json({ error: 'Invalid username or password.' }, 401);
  }

  const valid = await verifyPassword(password, userRow.password_hash);
  if (!valid) {
    return c.json({ error: 'Invalid username or password.' }, 401);
  }

  // Revoke any pre-existing session in DB on this shared computer before issuing a new cookie
  await revokeCurrentSession(c, false);
  const session = await createSession(c, userRow.id);
  const user = await loadAuthUserById(c.env.DB, userRow.id);

  if (!user) {
    return c.json({ error: 'Unable to load account profile.' }, 500);
  }

  await logAudit(c.env.DB, {
    actorUserId: user.id,
    action: 'AUTH_LOGIN',
    targetType: 'user',
    targetId: user.id,
  });

  return c.json({ user, session });
});

// POST /api/auth/register (Requires valid school access code)
authRoutes.post('/register', authRateLimit, async (c) => {
  const body = await c.req
    .json<{
      username?: string;
      displayName?: string;
      password?: string;
      accessCode?: string;
    }>()
    .catch(
      () =>
        ({}) as {
          username?: string;
          displayName?: string;
          password?: string;
          accessCode?: string;
        }
    );

  const username = (body.username ?? '').trim().toLowerCase();
  const displayName = (body.displayName ?? '').trim();
  const password = body.password ?? '';
  const accessCode = (body.accessCode ?? '').trim().toUpperCase();

  if (!/^[a-z0-9._-]{3,28}$/.test(username)) {
    return c.json(
      { error: 'Username must be 3–28 characters (letters, numbers, ., _, or -).' },
      400
    );
  }
  if (displayName.length < 2 || displayName.length > 36) {
    return c.json({ error: 'Display name must be between 2 and 36 characters.' }, 400);
  }
  if (password.length < 8) {
    return c.json({ error: 'Password must be at least 8 characters.' }, 400);
  }
  if (!accessCode) {
    return c.json({ error: 'A valid school access code is required to register.' }, 400);
  }

  const codeRow = await c.env.DB.prepare(
    `SELECT id, class_id, max_uses, uses_count, expires_at, is_active
     FROM access_codes WHERE UPPER(code) = ? LIMIT 1`
  )
    .bind(accessCode)
    .first<{
      id: string;
      class_id: string | null;
      max_uses: number;
      uses_count: number;
      expires_at: string | null;
      is_active: number;
    }>();

  if (!codeRow || codeRow.is_active !== 1) {
    return c.json({ error: 'Invalid or inactive school access code.' }, 400);
  }
  if (codeRow.uses_count >= codeRow.max_uses) {
    return c.json({ error: 'This school access code has reached its registration limit.' }, 400);
  }
  if (codeRow.expires_at && Date.parse(codeRow.expires_at) < Date.now()) {
    return c.json({ error: 'This school access code has expired.' }, 400);
  }

  const existing = await c.env.DB.prepare(`SELECT id FROM users WHERE LOWER(username) = ?`)
    .bind(username)
    .first<{ id: string }>();

  if (existing) {
    return c.json({ error: 'That username is already taken. Please choose another.' }, 409);
  }

  const userId = generateId('usr');
  const passwordHash = await hashPassword(password);
  const nowIso = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO users (id, username, password_hash, role, must_change_password, is_active, created_at, updated_at)
     VALUES (?, ?, ?, 'student', 0, 1, ?, ?)`
  )
    .bind(userId, username, passwordHash, nowIso, nowIso)
    .run();

  await c.env.DB.prepare(
    `INSERT INTO profiles (user_id, display_name, total_xp, level, current_chapter_number, created_at, updated_at)
     VALUES (?, ?, 0, 1, 1, ?, ?)`
  )
    .bind(userId, displayName, nowIso, nowIso)
    .run();

  await c.env.DB.prepare(
    `INSERT INTO daily_streaks (user_id, current_streak, longest_streak, updated_at)
     VALUES (?, 0, 0, ?)`
  )
    .bind(userId, nowIso)
    .run();

  if (codeRow.class_id) {
    await c.env.DB.prepare(
      `INSERT OR IGNORE INTO class_members (id, class_id, user_id, joined_at) VALUES (?, ?, ?, ?)`
    )
      .bind(generateId('cm'), codeRow.class_id, userId, nowIso)
      .run();
  }

  await c.env.DB.prepare(`UPDATE access_codes SET uses_count = uses_count + 1 WHERE id = ?`)
    .bind(codeRow.id)
    .run();

  await revokeCurrentSession(c, false);
  const session = await createSession(c, userId);
  const user = await loadAuthUserById(c.env.DB, userId);

  await logAudit(c.env.DB, {
    actorUserId: userId,
    action: 'AUTH_REGISTER',
    targetType: 'user',
    targetId: userId,
    metadata: { accessCode },
  });

  return c.json({ user, session }, 201);
});

// POST /api/auth/logout
authRoutes.post('/logout', async (c) => {
  await revokeCurrentSession(c);
  return c.json({ ok: true });
});

// GET /api/auth/me
authRoutes.get('/me', requireAuth, async (c) => {
  return c.json({
    user: c.get('user'),
    session: c.get('session'),
  });
});

// POST /api/auth/change-password
authRoutes.post('/change-password', requireAuth, async (c) => {
  const user = c.get('user');
  const body = await c.req
    .json<{ currentPassword?: string; newPassword?: string }>()
    .catch(() => ({}) as { currentPassword?: string; newPassword?: string });

  const currentPassword = body.currentPassword ?? '';
  const newPassword = body.newPassword ?? '';

  if (newPassword.length < 8) {
    return c.json({ error: 'New password must be at least 8 characters.' }, 400);
  }

  const row = await c.env.DB.prepare(`SELECT password_hash FROM users WHERE id = ?`)
    .bind(user.id)
    .first<{ password_hash: string }>();

  if (!row || !(await verifyPassword(currentPassword, row.password_hash))) {
    return c.json({ error: 'Current password is incorrect.' }, 400);
  }

  const newHash = await hashPassword(newPassword);
  await c.env.DB.prepare(
    `UPDATE users SET password_hash = ?, must_change_password = 0, updated_at = ? WHERE id = ?`
  )
    .bind(newHash, new Date().toISOString(), user.id)
    .run();

  await logAudit(c.env.DB, {
    actorUserId: user.id,
    action: 'AUTH_PASSWORD_CHANGED',
    targetType: 'user',
    targetId: user.id,
  });

  return c.json({ ok: true });
});
