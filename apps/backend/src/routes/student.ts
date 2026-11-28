import { Hono } from 'hono';
import { calculateLevelInfo, XP_REWARDS } from '@query/shared-types';
import { ACHIEVEMENTS, MISSIONS, getDailyChallengeForDate } from '@query/story-content';
import { getMissionDataset } from '@query/challenge-data';
import type { Env, AppVariables } from '../types';
import { requireAuth, loadAuthUserById } from '../middleware/auth';
import {
  computeChapterProgress,
  getCompletedMissionIds,
  getTodayDateKey,
} from '../game/progression';

export const studentRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

studentRoutes.use('*', requireAuth);

// GET /api/student/profile
studentRoutes.get('/profile', async (c) => {
  const user = c.get('user');
  const levelInfo = calculateLevelInfo(user.totalXp);
  const completedIds = await getCompletedMissionIds(c.env.DB, user.id);

  const achRow = await c.env.DB.prepare(
    `SELECT COUNT(*) AS cnt FROM user_achievements WHERE user_id = ?`
  )
    .bind(user.id)
    .first<{ cnt: number }>();

  const recentSubmissions = await c.env.DB.prepare(
    `SELECT id, mission_id, passed, execution_ms, created_at
     FROM mission_submissions
     WHERE user_id = ?
     ORDER BY created_at DESC LIMIT 8`
  )
    .bind(user.id)
    .all<{
      id: string;
      mission_id: string;
      passed: number;
      execution_ms: number;
      created_at: string;
    }>();

  const storyCompletedCount = MISSIONS.filter((m) => completedIds.has(m.id)).length;

  return c.json({
    user,
    levelInfo,
    missionsCompleted: storyCompletedCount,
    totalMissions: MISSIONS.length,
    achievementsUnlocked: achRow?.cnt ?? 0,
    totalAchievements: ACHIEVEMENTS.length,
    recentActivity: (recentSubmissions.results ?? []).map((r) => ({
      id: r.id,
      missionId: r.mission_id,
      passed: r.passed === 1,
      executionMs: r.execution_ms,
      createdAt: r.created_at,
    })),
  });
});

// PATCH /api/student/profile (Update display name)
studentRoutes.patch('/profile', async (c) => {
  const user = c.get('user');
  const body = await c.req
    .json<{ displayName?: string }>()
    .catch(() => ({}) as { displayName?: string });
  const displayName = (body.displayName ?? '').trim();

  if (displayName.length < 2 || displayName.length > 36) {
    return c.json({ error: 'Display name must be between 2 and 36 characters.' }, 400);
  }

  await c.env.DB.prepare(`UPDATE profiles SET display_name = ?, updated_at = ? WHERE user_id = ?`)
    .bind(displayName, new Date().toISOString(), user.id)
    .run();

  const updated = await loadAuthUserById(c.env.DB, user.id);
  return c.json({ user: updated });
});

// GET /api/student/progress
studentRoutes.get('/progress', async (c) => {
  const user = c.get('user');
  const rows = await c.env.DB.prepare(
    `SELECT mission_id, chapter_id, status, attempts, hints_used, best_duration_ms, completed_at
     FROM user_progress WHERE user_id = ?`
  )
    .bind(user.id)
    .all<{
      mission_id: string;
      chapter_id: string;
      status: string;
      attempts: number;
      hints_used: number;
      best_duration_ms: number | null;
      completed_at: string | null;
    }>();

  const progressMap = new Map((rows.results ?? []).map((r) => [r.mission_id, r]));
  const completedIds = new Set(
    (rows.results ?? []).filter((r) => r.status === 'completed').map((r) => r.mission_id)
  );
  const chapters = computeChapterProgress(completedIds);
  const unlockedChapterIds = new Set(chapters.filter((ch) => ch.unlocked).map((ch) => ch.chapterId));

  const missions = MISSIONS.map((m) => {
    const rec = progressMap.get(m.id);
    const unlocked = unlockedChapterIds.has(m.chapterId);
    const status =
      rec?.status === 'completed' ? 'completed' : unlocked ? 'available' : 'locked';

    return {
      missionId: m.id,
      chapterId: m.chapterId,
      status,
      completedAt: rec?.completed_at ?? null,
      attempts: rec?.attempts ?? 0,
      hintsUsed: rec?.hints_used ?? 0,
      bestDurationMs: rec?.best_duration_ms ?? null,
    };
  });

  // Determine next recommended mission to continue investigation
  const nextMission =
    missions.find((m) => m.status === 'available') ?? missions[missions.length - 1];

  return c.json({
    chapters,
    missions,
    nextMissionId: nextMission?.missionId ?? 'm-01-01',
    completedStoryCount: missions.filter((m) => m.status === 'completed').length,
    totalStoryCount: MISSIONS.length,
  });
});

// GET /api/student/xp
studentRoutes.get('/xp', async (c) => {
  const user = c.get('user');
  const levelInfo = calculateLevelInfo(user.totalXp);

  const history = await c.env.DB.prepare(
    `SELECT id, source_type, source_id, amount, description, created_at
     FROM user_xp
     WHERE user_id = ?
     ORDER BY created_at DESC LIMIT 30`
  )
    .bind(user.id)
    .all<{
      id: string;
      source_type: string;
      source_id: string;
      amount: number;
      description: string;
      created_at: string;
    }>();

  return c.json({
    totalXp: user.totalXp,
    levelInfo,
    streak: {
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
    },
    history: (history.results ?? []).map((h) => ({
      id: h.id,
      sourceType: h.source_type,
      sourceId: h.source_id,
      amount: h.amount,
      description: h.description,
      createdAt: h.created_at,
    })),
  });
});

// GET /api/student/achievements
studentRoutes.get('/achievements', async (c) => {
  const user = c.get('user');
  const rows = await c.env.DB.prepare(
    `SELECT achievement_id, unlocked_at FROM user_achievements WHERE user_id = ?`
  )
    .bind(user.id)
    .all<{ achievement_id: string; unlocked_at: string }>();

  const unlockedMap = new Map((rows.results ?? []).map((r) => [r.achievement_id, r.unlocked_at]));

  const achievements = ACHIEVEMENTS.map((a) => ({
    ...a,
    unlocked: unlockedMap.has(a.id),
    unlockedAt: unlockedMap.get(a.id) ?? null,
  }));

  return c.json({
    unlockedCount: unlockedMap.size,
    totalCount: ACHIEVEMENTS.length,
    achievements,
  });
});

// GET /api/student/daily
studentRoutes.get('/daily', async (c) => {
  const user = c.get('user');
  const dateKey = getTodayDateKey();
  const mission = getDailyChallengeForDate(dateKey);
  const dataset = getMissionDataset(mission.id);

  const done = await c.env.DB.prepare(
    `SELECT id FROM user_xp WHERE user_id = ? AND source_type = 'daily_challenge' AND source_id = ? LIMIT 1`
  )
    .bind(user.id, `${dateKey}:${mission.id}`)
    .first<{ id: string }>();

  return c.json({
    dateKey,
    mission,
    dataset,
    completedToday: Boolean(done),
    xpReward: XP_REWARDS.dailyChallenge,
  });
});
