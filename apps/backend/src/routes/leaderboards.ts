import { Hono } from 'hono';
import { calculateLevelInfo } from '@query/shared-types';
import type { LeaderboardEntry } from '@query/shared-types';
import type { Env, AppVariables } from '../types';
import { requireAuth } from '../middleware/auth';

export const leaderboardRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

leaderboardRoutes.use('*', requireAuth);

function parsePagination(pageParam?: string, pageSizeParam?: string) {
  const page = Math.max(1, Number.parseInt(pageParam ?? '1', 10) || 1);
  const pageSize = Math.max(5, Math.min(50, Number.parseInt(pageSizeParam ?? '15', 10) || 15));
  const offset = (page - 1) * pageSize;
  return { page, pageSize, offset };
}

// GET /api/leaderboards/global (All-time global student leaderboard)
leaderboardRoutes.get('/global', async (c) => {
  const currentUser = c.get('user');
  const { page, pageSize, offset } = parsePagination(c.req.query('page'), c.req.query('pageSize'));

  const totalRow = await c.env.DB.prepare(
    `SELECT COUNT(*) AS cnt FROM users WHERE role = 'student' AND is_active = 1`
  ).first<{ cnt: number }>();

  const rows = await c.env.DB.prepare(
    `SELECT
       u.id AS user_id,
       p.display_name,
       p.total_xp AS xp,
       (SELECT COUNT(*) FROM user_achievements ua WHERE ua.user_id = u.id) AS achievement_count,
       (SELECT COUNT(*) FROM user_progress up WHERE up.user_id = u.id AND up.status = 'completed' AND up.chapter_id != 'daily') AS missions_completed
     FROM users u
     JOIN profiles p ON p.user_id = u.id
     WHERE u.role = 'student' AND u.is_active = 1
     ORDER BY p.total_xp DESC, missions_completed DESC, p.display_name ASC
     LIMIT ? OFFSET ?`
  )
    .bind(pageSize, offset)
    .all<{
      user_id: string;
      display_name: string;
      xp: number;
      achievement_count: number;
      missions_completed: number;
    }>();

  const rankRow = await c.env.DB.prepare(
    `SELECT COUNT(*) + 1 AS user_rank
     FROM users u
     JOIN profiles p ON p.user_id = u.id
     WHERE u.role = 'student' AND u.is_active = 1 AND p.total_xp > (
       SELECT total_xp FROM profiles WHERE user_id = ?
     )`
  )
    .bind(currentUser.id)
    .first<{ user_rank: number }>();

  const entries: LeaderboardEntry[] = (rows.results ?? []).map((r, idx) => {
    const info = calculateLevelInfo(r.xp);
    return {
      rank: offset + idx + 1,
      userId: r.user_id,
      displayName: r.display_name,
      level: info.level,
      rankTitle: info.rank.title,
      xp: r.xp,
      achievementCount: r.achievement_count,
      missionsCompleted: r.missions_completed,
      isCurrentUser: r.user_id === currentUser.id,
    };
  });

  return c.json({
    scope: 'global',
    page,
    pageSize,
    total: totalRow?.cnt ?? 0,
    entries,
    currentUserRank: currentUser.role === 'student' ? (rankRow?.user_rank ?? null) : null,
  });
});

// GET /api/leaderboards/class
leaderboardRoutes.get('/class', async (c) => {
  const currentUser = c.get('user');
  const { page, pageSize, offset } = parsePagination(c.req.query('page'), c.req.query('pageSize'));
  const requestedClassId = c.req.query('classId') ?? currentUser.classId;

  if (!requestedClassId) {
    return c.json({
      scope: 'class',
      className: null,
      page,
      pageSize,
      total: 0,
      entries: [],
      currentUserRank: null,
    });
  }

  // Students can only view their own class leaderboard; teachers can view any class they own
  if (currentUser.role === 'student' && requestedClassId !== currentUser.classId) {
    return c.json({ error: 'You can only view your own class leaderboard.' }, 403);
  }

  const classRow = await c.env.DB.prepare(`SELECT id, name FROM classes WHERE id = ?`)
    .bind(requestedClassId)
    .first<{ id: string; name: string }>();

  const totalRow = await c.env.DB.prepare(
    `SELECT COUNT(*) AS cnt
     FROM class_members cm
     JOIN users u ON u.id = cm.user_id
     WHERE cm.class_id = ? AND u.role = 'student' AND u.is_active = 1`
  )
    .bind(requestedClassId)
    .first<{ cnt: number }>();

  const rows = await c.env.DB.prepare(
    `SELECT
       u.id AS user_id,
       p.display_name,
       p.total_xp AS xp,
       (SELECT COUNT(*) FROM user_achievements ua WHERE ua.user_id = u.id) AS achievement_count,
       (SELECT COUNT(*) FROM user_progress up WHERE up.user_id = u.id AND up.status = 'completed' AND up.chapter_id != 'daily') AS missions_completed
     FROM class_members cm
     JOIN users u ON u.id = cm.user_id
     JOIN profiles p ON p.user_id = u.id
     WHERE cm.class_id = ? AND u.role = 'student' AND u.is_active = 1
     ORDER BY p.total_xp DESC, missions_completed DESC, p.display_name ASC
     LIMIT ? OFFSET ?`
  )
    .bind(requestedClassId, pageSize, offset)
    .all<{
      user_id: string;
      display_name: string;
      xp: number;
      achievement_count: number;
      missions_completed: number;
    }>();

  const entries: LeaderboardEntry[] = (rows.results ?? []).map((r, idx) => {
    const info = calculateLevelInfo(r.xp);
    return {
      rank: offset + idx + 1,
      userId: r.user_id,
      displayName: r.display_name,
      level: info.level,
      rankTitle: info.rank.title,
      xp: r.xp,
      achievementCount: r.achievement_count,
      missionsCompleted: r.missions_completed,
      isCurrentUser: r.user_id === currentUser.id,
    };
  });

  const currentEntry = entries.find((e) => e.isCurrentUser);

  return c.json({
    scope: 'class',
    className: classRow?.name ?? null,
    page,
    pageSize,
    total: totalRow?.cnt ?? 0,
    entries,
    currentUserRank: currentEntry?.rank ?? null,
  });
});

// GET /api/leaderboards/weekly (XP earned in the last 7 days)
leaderboardRoutes.get('/weekly', async (c) => {
  const currentUser = c.get('user');
  const { page, pageSize, offset } = parsePagination(c.req.query('page'), c.req.query('pageSize'));
  const sinceIso = new Date(Date.now() - 7 * 86400000).toISOString();

  const totalRow = await c.env.DB.prepare(
    `SELECT COUNT(*) AS cnt FROM users WHERE role = 'student' AND is_active = 1`
  ).first<{ cnt: number }>();

  const rows = await c.env.DB.prepare(
    `SELECT
       u.id AS user_id,
       p.display_name,
       p.total_xp,
       COALESCE((SELECT SUM(ux.amount) FROM user_xp ux WHERE ux.user_id = u.id AND ux.created_at >= ?), 0) AS weekly_xp,
       (SELECT COUNT(*) FROM user_achievements ua WHERE ua.user_id = u.id) AS achievement_count,
       (SELECT COUNT(*) FROM user_progress up WHERE up.user_id = u.id AND up.status = 'completed' AND up.chapter_id != 'daily') AS missions_completed
     FROM users u
     JOIN profiles p ON p.user_id = u.id
     WHERE u.role = 'student' AND u.is_active = 1
     ORDER BY weekly_xp DESC, p.total_xp DESC, p.display_name ASC
     LIMIT ? OFFSET ?`
  )
    .bind(sinceIso, pageSize, offset)
    .all<{
      user_id: string;
      display_name: string;
      total_xp: number;
      weekly_xp: number;
      achievement_count: number;
      missions_completed: number;
    }>();

  const entries: LeaderboardEntry[] = (rows.results ?? []).map((r, idx) => {
    const info = calculateLevelInfo(r.total_xp);
    return {
      rank: offset + idx + 1,
      userId: r.user_id,
      displayName: r.display_name,
      level: info.level,
      rankTitle: info.rank.title,
      xp: r.weekly_xp,
      achievementCount: r.achievement_count,
      missionsCompleted: r.missions_completed,
      isCurrentUser: r.user_id === currentUser.id,
    };
  });

  const currentEntry = entries.find((e) => e.isCurrentUser);

  return c.json({
    scope: 'weekly',
    page,
    pageSize,
    total: totalRow?.cnt ?? 0,
    entries,
    currentUserRank: currentEntry?.rank ?? null,
  });
});
