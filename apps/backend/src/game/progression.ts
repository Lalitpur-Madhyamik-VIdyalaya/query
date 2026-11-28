import { calculateLevelInfo, XP_REWARDS } from '@query/shared-types';
import type {
  AchievementDefinition,
  ChapterProgressSummary,
  MissionCompleteResponse,
} from '@query/shared-types';
import { ACHIEVEMENTS, CHAPTERS, MISSIONS, getMissionById } from '@query/story-content';
import { generateId } from '../auth/crypto';

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getCompletedMissionIds(db: D1Database, userId: string): Promise<Set<string>> {
  const res = await db
    .prepare(`SELECT mission_id FROM user_progress WHERE user_id = ? AND status = 'completed'`)
    .bind(userId)
    .all<{ mission_id: string }>();

  return new Set((res.results ?? []).map((r) => r.mission_id));
}

export function computeChapterProgress(completedIds: Set<string>): ChapterProgressSummary[] {
  const summaries: ChapterProgressSummary[] = [];
  let previousCompleted = true;

  for (const ch of CHAPTERS) {
    const completedCount = ch.missionIds.filter((id) => completedIds.has(id)).length;
    const totalMissions = ch.missionIds.length;
    const completed = completedCount >= totalMissions;
    const unlocked = ch.number === 1 || previousCompleted;

    summaries.push({
      chapterId: ch.id,
      number: ch.number,
      title: ch.title,
      unlocked,
      completed,
      completedMissions: completedCount,
      totalMissions,
    });

    previousCompleted = completed;
  }

  return summaries;
}

export async function updateDailyStreak(
  db: D1Database,
  userId: string
): Promise<{ currentStreak: number; longestStreak: number }> {
  const today = getTodayDateKey();
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  const row = await db
    .prepare(`SELECT current_streak, longest_streak, last_activity_date FROM daily_streaks WHERE user_id = ?`)
    .bind(userId)
    .first<{
      current_streak: number;
      longest_streak: number;
      last_activity_date: string | null;
    }>();

  let current = row?.current_streak ?? 0;
  let longest = row?.longest_streak ?? 0;
  const lastDate = row?.last_activity_date ?? null;

  if (lastDate === today) {
    return { currentStreak: Math.max(1, current), longestStreak: Math.max(1, longest) };
  }

  if (lastDate === yesterday) {
    current += 1;
  } else {
    current = 1;
  }
  if (current > longest) longest = current;

  await db
    .prepare(
      `INSERT INTO daily_streaks (user_id, current_streak, longest_streak, last_activity_date, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET
         current_streak = excluded.current_streak,
         longest_streak = excluded.longest_streak,
         last_activity_date = excluded.last_activity_date,
         updated_at = excluded.updated_at`
    )
    .bind(userId, current, longest, today, new Date().toISOString())
    .run();

  return { currentStreak: current, longestStreak: longest };
}

async function grantXpLedgerEntry(
  db: D1Database,
  userId: string,
  sourceType: 'mission' | 'chapter_bonus' | 'daily_challenge' | 'achievement',
  sourceId: string,
  amount: number,
  description: string
): Promise<boolean> {
  if (amount <= 0) return false;
  const res = await db
    .prepare(
      `INSERT OR IGNORE INTO user_xp (id, user_id, source_type, source_id, amount, description, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(generateId('xp'), userId, sourceType, sourceId, amount, description, new Date().toISOString())
    .run();

  return (res.meta?.changes ?? 0) > 0;
}

export async function unlockAchievementIfEligible(
  db: D1Database,
  userId: string,
  achievementCode: string
): Promise<AchievementDefinition | null> {
  const def = ACHIEVEMENTS.find((a) => a.code === achievementCode);
  if (!def) return null;

  const res = await db
    .prepare(
      `INSERT OR IGNORE INTO user_achievements (id, user_id, achievement_id, unlocked_at)
       VALUES (?, ?, ?, ?)`
    )
    .bind(generateId('uach'), userId, def.id, new Date().toISOString())
    .run();

  if ((res.meta?.changes ?? 0) > 0) {
    if (def.xpBonus > 0) {
      await grantXpLedgerEntry(
        db,
        userId,
        'achievement',
        def.id,
        def.xpBonus,
        `Achievement Unlocked: ${def.title}`
      );
    }
    return def;
  }
  return null;
}

export async function recalculateProfileXp(
  db: D1Database,
  userId: string
): Promise<{ totalXp: number; level: number; rankTitle: string }> {
  const row = await db
    .prepare(`SELECT COALESCE(SUM(amount), 0) AS total FROM user_xp WHERE user_id = ?`)
    .bind(userId)
    .first<{ total: number }>();

  const totalXp = row?.total ?? 0;
  const info = calculateLevelInfo(totalXp);

  await db
    .prepare(`UPDATE profiles SET total_xp = ?, level = ?, updated_at = ? WHERE user_id = ?`)
    .bind(totalXp, info.level, new Date().toISOString(), userId)
    .run();

  return { totalXp, level: info.level, rankTitle: info.rank.title };
}

export async function completeMissionServerSide(
  db: D1Database,
  params: {
    userId: string;
    missionId: string;
    hintsUsed: number;
    durationMs: number;
    isDaily?: boolean;
  }
): Promise<MissionCompleteResponse> {
  const mission = getMissionById(params.missionId);
  if (!mission) {
    throw new Error('Mission not found');
  }

  const profileBefore = await db
    .prepare(`SELECT total_xp, level FROM profiles WHERE user_id = ?`)
    .bind(params.userId)
    .first<{ total_xp: number; level: number }>();

  const previousTotalXp = profileBefore?.total_xp ?? 0;
  const previousLevel = calculateLevelInfo(previousTotalXp).level;

  const isDaily = params.isDaily === true || mission.chapterId === 'daily';
  const todayKey = getTodayDateKey();
  const nowIso = new Date().toISOString();

  // Check if already completed
  const progressKey = isDaily ? `daily:${todayKey}:${mission.id}` : mission.id;
  const existing = await db
    .prepare(`SELECT status, best_duration_ms FROM user_progress WHERE user_id = ? AND mission_id = ?`)
    .bind(params.userId, progressKey)
    .first<{ status: string; best_duration_ms: number | null }>();

  const alreadyCompleted = existing?.status === 'completed';

  // Upsert user_progress
  if (!existing) {
    await db
      .prepare(
        `INSERT INTO user_progress (id, user_id, mission_id, chapter_id, status, attempts, hints_used, best_duration_ms, completed_at, updated_at)
         VALUES (?, ?, ?, ?, 'completed', 1, ?, ?, ?, ?)`
      )
      .bind(
        generateId('prog'),
        params.userId,
        progressKey,
        mission.chapterId,
        params.hintsUsed,
        params.durationMs,
        nowIso,
        nowIso
      )
      .run();
  } else {
    const bestDuration =
      existing.best_duration_ms == null
        ? params.durationMs
        : Math.min(existing.best_duration_ms, params.durationMs);

    await db
      .prepare(
        `UPDATE user_progress
         SET status = 'completed',
             attempts = attempts + 1,
             hints_used = MIN(hints_used, ?),
             best_duration_ms = ?,
             completed_at = COALESCE(completed_at, ?),
             updated_at = ?
         WHERE user_id = ? AND mission_id = ?`
      )
      .bind(params.hintsUsed, bestDuration, nowIso, nowIso, params.userId, progressKey)
      .run();
  }

  // Server-calculated XP (never trusts frontend XP!)
  let xpAwarded = 0;
  if (isDaily) {
    const granted = await grantXpLedgerEntry(
      db,
      params.userId,
      'daily_challenge',
      `${todayKey}:${mission.id}`,
      XP_REWARDS.dailyChallenge,
      `Daily Challenge: ${mission.title}`
    );
    if (granted) xpAwarded = XP_REWARDS.dailyChallenge;
  } else {
    const serverMissionXp = XP_REWARDS[mission.difficulty];
    const granted = await grantXpLedgerEntry(
      db,
      params.userId,
      'mission',
      mission.id,
      serverMissionXp,
      `Mission Completed: ${mission.code} ${mission.title}`
    );
    if (granted) xpAwarded = serverMissionXp;
  }

  // Update streak
  const streakUpdated = await updateDailyStreak(db, params.userId);

  // Evaluate chapter completion & next chapter unlock
  const completedIds = await getCompletedMissionIds(db, params.userId);
  let chapterBonusAwarded = 0;
  let chapterCompleted = false;
  let nextChapterUnlocked: string | null = null;

  if (!isDaily) {
    const chapter = CHAPTERS.find((c) => c.id === mission.chapterId);
    if (chapter) {
      const allChapterMissionsDone = chapter.missionIds.every((id) => completedIds.has(id));
      if (allChapterMissionsDone) {
        chapterCompleted = true;
        const bonusGranted = await grantXpLedgerEntry(
          db,
          params.userId,
          'chapter_bonus',
          chapter.id,
          XP_REWARDS.chapterCompletion,
          `Chapter 0${chapter.number} Cleared: ${chapter.title}`
        );
        if (bonusGranted) {
          chapterBonusAwarded = XP_REWARDS.chapterCompletion;
          const nextCh = CHAPTERS.find((c) => c.number === chapter.number + 1);
          if (nextCh) {
            nextChapterUnlocked = nextCh.id;
            await db
              .prepare(
                `UPDATE profiles SET current_chapter_number = MAX(current_chapter_number, ?) WHERE user_id = ?`
              )
              .bind(nextCh.number, params.userId)
              .run();
          }
        }
      }
    }
  }

  // Evaluate achievements
  const newlyUnlocked: AchievementDefinition[] = [];
  const tryUnlock = async (code: string) => {
    const unlocked = await unlockAchievementIfEligible(db, params.userId, code);
    if (unlocked) newlyUnlocked.push(unlocked);
  };

  await tryUnlock('FIRST_QUERY');
  if (!isDaily) {
    await tryUnlock('DETECTIVE');
  }
  if (params.hintsUsed === 0) {
    await tryUnlock('PERFECTIONIST');
  }
  if (isDaily) {
    await tryUnlock('NIGHT_OWL');
  }
  if (mission.isBoss) {
    await tryUnlock('BOSS_SLAYER');
  }
  if (streakUpdated.currentStreak >= 3) {
    await tryUnlock('STREAK_3');
  }

  // Chapter-specific achievements
  const chapterChecks: Record<string, string> = {
    'ch-02': 'FILTER_SPECIALIST',
    'ch-04': 'FINANCIAL_AUDITOR',
    'ch-05': 'JOIN_MASTER',
    'ch-06': 'GHOST_HUNTER',
    'ch-07': 'DATA_SURGEON',
    'ch-08': 'ARCHIVE_RECOVERED',
  };
  for (const [chId, achCode] of Object.entries(chapterChecks)) {
    const ch = CHAPTERS.find((c) => c.id === chId);
    if (ch && ch.missionIds.every((id) => completedIds.has(id))) {
      await tryUnlock(achCode);
    }
  }

  // Recalculate total XP & level from immutable ledger
  const updatedProfile = await recalculateProfileXp(db, params.userId);

  return {
    alreadyCompleted,
    xpAwarded,
    chapterBonusAwarded,
    chapterCompleted,
    nextChapterUnlocked,
    newTotalXp: updatedProfile.totalXp,
    previousLevel,
    newLevel: updatedProfile.level,
    leveledUp: updatedProfile.level > previousLevel,
    rankTitle: updatedProfile.rankTitle,
    streakUpdated,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

export function isMissionUnlockedForUser(missionId: string, completedIds: Set<string>): boolean {
  const mission = MISSIONS.find((m) => m.id === missionId);
  if (!mission) return true; // Daily challenges are always accessible
  const chapters = computeChapterProgress(completedIds);
  const chSummary = chapters.find((c) => c.chapterId === mission.chapterId);
  return chSummary?.unlocked ?? false;
}
