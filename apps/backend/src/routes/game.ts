import { Hono } from 'hono';
import { CHAPTERS, MISSIONS, STORY_ENDINGS, getMissionById } from '@query/story-content';
import { getMissionDataset } from '@query/challenge-data';
import type { Env, AppVariables } from '../types';
import { requireAuth } from '../middleware/auth';
import { rateLimit } from '../middleware/security';
import { generateId } from '../auth/crypto';
import {
  completeMissionServerSide,
  computeChapterProgress,
  getCompletedMissionIds,
  isMissionUnlockedForUser,
  unlockAchievementIfEligible,
  recalculateProfileXp,
} from '../game/progression';

export const gameRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

gameRoutes.use('*', requireAuth);

const submitRateLimit = rateLimit({
  keyPrefix: 'submit',
  maxRequests: 60,
  windowMs: 60_000,
});

// GET /api/chapters
gameRoutes.get('/chapters', async (c) => {
  const user = c.get('user');
  const completedIds = await getCompletedMissionIds(c.env.DB, user.id);
  const progress = computeChapterProgress(completedIds);
  const progressMap = new Map(progress.map((p) => [p.chapterId, p]));

  const chapters = CHAPTERS.map((ch) => {
    const p = progressMap.get(ch.id)!;
    return {
      ...ch,
      unlocked: p.unlocked,
      completed: p.completed,
      completedMissions: p.completedMissions,
      totalMissions: p.totalMissions,
    };
  });

  return c.json({ chapters });
});

// GET /api/chapters/:id
gameRoutes.get('/chapters/:id', async (c) => {
  const user = c.get('user');
  const chapterId = c.req.param('id');
  const chapter = CHAPTERS.find((ch) => ch.id === chapterId || ch.slug === chapterId);
  if (!chapter) {
    return c.json({ error: 'Chapter not found.' }, 404);
  }

  const completedIds = await getCompletedMissionIds(c.env.DB, user.id);
  const progress = computeChapterProgress(completedIds);
  const chProgress = progress.find((p) => p.chapterId === chapter.id)!;

  const missions = MISSIONS.filter((m) => m.chapterId === chapter.id).map((m) => ({
    ...m,
    status: completedIds.has(m.id)
      ? 'completed'
      : chProgress.unlocked
        ? 'available'
        : 'locked',
  }));

  return c.json({
    chapter: {
      ...chapter,
      unlocked: chProgress.unlocked,
      completed: chProgress.completed,
      completedMissions: chProgress.completedMissions,
      totalMissions: chProgress.totalMissions,
    },
    missions,
  });
});

// GET /api/missions/:id
gameRoutes.get('/missions/:id', async (c) => {
  const user = c.get('user');
  const missionId = c.req.param('id');
  const mission = getMissionById(missionId);
  if (!mission) {
    return c.json({ error: 'Mission not found.' }, 404);
  }

  const completedIds = await getCompletedMissionIds(c.env.DB, user.id);
  if (mission.chapterId !== 'daily' && !isMissionUnlockedForUser(mission.id, completedIds)) {
    return c.json({ error: 'This chapter is currently locked. Complete the previous chapter first.' }, 403);
  }

  const dataset = getMissionDataset(mission.id);
  if (!dataset) {
    return c.json({ error: 'Mission dataset unavailable.' }, 500);
  }

  const chapter = CHAPTERS.find((ch) => ch.id === mission.chapterId) ?? null;

  return c.json({
    mission,
    chapter,
    dataset,
    completed: completedIds.has(mission.id),
  });
});

// POST /api/missions/:id/submit (Records an attempt for teacher monitoring & FIRST_QUERY achievement)
gameRoutes.post('/missions/:id/submit', submitRateLimit, async (c) => {
  const user = c.get('user');
  const missionId = c.req.param('id') ?? '';
  const mission = getMissionById(missionId);
  if (!mission) {
    return c.json({ error: 'Mission not found.' }, 404);
  }

  const body = await c.req
    .json<{
      sqlQuery?: string;
      passed?: boolean;
      hintsUsed?: number;
      executionMs?: number;
    }>()
    .catch(
      () =>
        ({}) as {
          sqlQuery?: string;
          passed?: boolean;
          hintsUsed?: number;
          executionMs?: number;
        }
    );

  const sqlQuery = String(body.sqlQuery ?? '').slice(0, 8000);
  const passed = body.passed === true;
  const hintsUsed = Math.max(0, Math.min(20, Number(body.hintsUsed ?? 0)));
  const executionMs = Math.max(0, Math.min(60000, Math.round(Number(body.executionMs ?? 0))));

  const submissionId = generateId('sub');
  await c.env.DB.prepare(
    `INSERT INTO mission_submissions (id, user_id, mission_id, sql_query, passed, hints_used, execution_ms, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      submissionId,
      user.id,
      mission.id,
      sqlQuery,
      passed ? 1 : 0,
      hintsUsed,
      executionMs,
      new Date().toISOString()
    )
    .run();

  // Award FIRST_QUERY achievement on any successful query run
  const firstQueryUnlocked = await unlockAchievementIfEligible(c.env.DB, user.id, 'FIRST_QUERY');
  if (firstQueryUnlocked) {
    await recalculateProfileXp(c.env.DB, user.id);
  }

  return c.json({
    submissionId,
    recorded: true,
    newlyUnlockedAchievement: firstQueryUnlocked,
  });
});

// POST /api/missions/:id/complete (Server-authoritative XP, progression, streak & achievement award)
gameRoutes.post('/missions/:id/complete', submitRateLimit, async (c) => {
  const user = c.get('user');
  const missionId = c.req.param('id') ?? '';
  const mission = getMissionById(missionId);
  if (!mission) {
    return c.json({ error: 'Mission not found.' }, 404);
  }

  const completedIds = await getCompletedMissionIds(c.env.DB, user.id);
  if (mission.chapterId !== 'daily' && !isMissionUnlockedForUser(mission.id, completedIds)) {
    return c.json({ error: 'Cannot complete a locked chapter mission.' }, 403);
  }

  const body = await c.req
    .json<{
      sqlQuery?: string;
      hintsUsed?: number;
      executionMs?: number;
      isDaily?: boolean;
    }>()
    .catch(
      () =>
        ({}) as {
          sqlQuery?: string;
          hintsUsed?: number;
          executionMs?: number;
          isDaily?: boolean;
        }
    );

  const sqlQuery = String(body.sqlQuery ?? '').trim().slice(0, 8000);
  if (!sqlQuery) {
    return c.json({ error: 'A valid SQL query submission is required.' }, 400);
  }

  const hintsUsed = Math.max(0, Math.min(20, Number(body.hintsUsed ?? 0)));
  const executionMs = Math.max(0, Math.min(60000, Math.round(Number(body.executionMs ?? 0))));

  // Record passing submission
  await c.env.DB.prepare(
    `INSERT INTO mission_submissions (id, user_id, mission_id, sql_query, passed, hints_used, execution_ms, created_at)
     VALUES (?, ?, ?, ?, 1, ?, ?, ?)`
  )
    .bind(
      generateId('sub'),
      user.id,
      mission.id,
      sqlQuery,
      hintsUsed,
      executionMs,
      new Date().toISOString()
    )
    .run();

  const result = await completeMissionServerSide(c.env.DB, {
    userId: user.id,
    missionId: mission.id,
    hintsUsed,
    durationMs: executionMs,
    isDaily: body.isDaily === true || mission.chapterId === 'daily',
  });

  return c.json(result);
});

// POST /api/story/ending (Save the student's chosen ending after completing Chapter 08)
gameRoutes.post('/story/ending', async (c) => {
  const user = c.get('user');
  const body = await c.req
    .json<{ endingId?: string }>()
    .catch(() => ({}) as { endingId?: string });
  const ending = STORY_ENDINGS.find((e) => e.id === body.endingId);
  if (!ending) {
    return c.json({ error: 'Invalid story ending selection.' }, 400);
  }

  const completedIds = await getCompletedMissionIds(c.env.DB, user.id);
  if (!completedIds.has('m-08-03')) {
    return c.json({ error: 'Complete the Final Boss Investigation before selecting an ending.' }, 403);
  }

  await c.env.DB.prepare(`UPDATE profiles SET story_ending = ?, updated_at = ? WHERE user_id = ?`)
    .bind(ending.id, new Date().toISOString(), user.id)
    .run();

  return c.json({ ending });
});
