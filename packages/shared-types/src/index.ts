export type UserRole = 'student' | 'teacher' | 'admin';

export type MissionDifficulty = 'easy' | 'medium' | 'hard' | 'boss';

export interface RankDefinition {
  index: number;
  title: string;
  minXp: number;
  badgeCode: string;
}

export const RANKS: readonly RankDefinition[] = [
  { index: 1, title: 'SQL Beginner', minXp: 0, badgeCode: 'RNK-01' },
  { index: 2, title: 'Query Explorer', minXp: 150, badgeCode: 'RNK-02' },
  { index: 3, title: 'Data Analyst', minXp: 450, badgeCode: 'RNK-03' },
  { index: 4, title: 'Database Engineer', minXp: 900, badgeCode: 'RNK-04' },
  { index: 5, title: 'SQL Master', minXp: 1500, badgeCode: 'RNK-05' },
  { index: 6, title: 'Database Legend', minXp: 2300, badgeCode: 'RNK-06' },
] as const;

export const XP_REWARDS = {
  easy: 10,
  medium: 25,
  hard: 50,
  boss: 100,
  chapterCompletion: 150,
  dailyChallenge: 30,
} as const;

export function getXpForLevel(level: number): number {
  if (level <= 1) return 0;
  // Progressive curve: Level 2 = 60, Level 3 = 140, Level 4 = 240, ...
  return Math.floor(40 * (level - 1) + 20 * (level - 1) * (level - 2));
}

export function calculateLevelInfo(totalXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
  progressPercent: number;
  rank: RankDefinition;
} {
  let level = 1;
  while (getXpForLevel(level + 1) <= totalXp && level < 50) {
    level++;
  }
  const currentLevelXp = getXpForLevel(level);
  const nextLevelXp = getXpForLevel(level + 1);
  const xpIntoLevel = totalXp - currentLevelXp;
  const xpNeededForNext = Math.max(1, nextLevelXp - currentLevelXp);
  const progressPercent = Math.min(100, Math.round((xpIntoLevel / xpNeededForNext) * 100));

  let rank: RankDefinition = RANKS[0];
  for (const r of RANKS) {
    if (totalXp >= r.minXp) {
      rank = r;
    }
  }

  return {
    level,
    currentLevelXp,
    nextLevelXp,
    xpIntoLevel,
    xpNeededForNext,
    progressPercent,
    rank,
  };
}

// --- Auth & User ---

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  mustChangePassword?: boolean;
  classId: string | null;
  className: string | null;
  totalXp: number;
  level: number;
  rankTitle: string;
  currentStreak: number;
  longestStreak: number;
  storyEnding: string | null;
  createdAt: string;
}

export interface SessionMeta {
  sessionId: string;
  expiresAt: string;
  lastActiveAt: string;
}

export interface AuthMeResponse {
  user: AuthUser;
  session: SessionMeta;
}

// --- Story & Characters ---

export interface StoryCharacter {
  id: string;
  name: string;
  role: string;
  affiliation: string;
  clearance: string;
  bio: string;
  accentColor: string;
  initials: string;
}

export interface DialogueLine {
  id: string;
  speakerId: string;
  timestamp: string;
  channel: string;
  text: string;
  classifiedNote?: string;
}

export interface EvidenceRecord {
  id: string;
  code: string;
  title: string;
  chapterId: string;
  summary: string;
  classification: 'RESTRICTED' | 'CONFIDENTIAL' | 'EYES ONLY';
}

export interface StoryEnding {
  id: 'public_disclosure' | 'bureau_custody' | 'silent_restoration';
  title: string;
  subtitle: string;
  summary: string;
  epilogue: string[];
  consequenceTag: string;
}

// --- Chapters & Missions ---

export interface ChapterDefinition {
  id: string;
  number: number;
  slug: string;
  title: string;
  subtitle: string;
  sqlConcepts: string[];
  classifiedDossier: string;
  location: string;
  incidentTimestamp: string;
  introDialogue: DialogueLine[];
  outroDialogue: DialogueLine[];
  evidenceUnlocked: EvidenceRecord;
  missionIds: string[];
  completionBonusXp: number;
}

export interface MissionDefinition {
  id: string;
  chapterId: string;
  orderInChapter: number;
  code: string;
  title: string;
  difficulty: MissionDifficulty;
  xpReward: number;
  sqlConcepts: string[];
  storyContext: string;
  briefing: string;
  objective: string;
  hints: string[];
  debriefMessage: string;
  debriefSpeakerId: string;
  evidenceTag: string;
  isBoss?: boolean;
}

// --- SQL Engine & Challenge Data ---

export interface ColumnSchema {
  name: string;
  type: string;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
  references?: string;
  description?: string;
}

export interface TableSchema {
  name: string;
  description: string;
  columns: ColumnSchema[];
}

export interface MissionDataset {
  missionId: string;
  databaseName: string;
  setupSql: string;
  starterSql: string;
  solutionSql: string;
  /** Optional SELECT query run after DML statements (INSERT/UPDATE/DELETE) to verify table state */
  verifySql?: string;
  /** Whether row ordering must match expected output */
  orderMatters?: boolean;
  /** Columns that must appear in the result set (case-insensitive) */
  requiredColumns?: string[];
  /** Optional SQL keywords expected (gentle anti-hardcoding check) */
  expectedKeywords?: string[];
  tables: TableSchema[];
}

export interface QueryResultSet {
  columns: string[];
  rows: (string | number | null)[][];
  rowCount: number;
  truncated?: boolean;
}

export interface SqlExecutionResponse {
  ok: boolean;
  results: QueryResultSet[];
  error?: string;
  durationMs: number;
  rowsModified?: number;
}

export interface ValidationFeedback {
  passed: boolean;
  message: string;
  details?: string[];
  expectedRowCount?: number;
  actualRowCount?: number;
}

// --- Progression, XP & Achievements ---

export interface MissionProgressItem {
  missionId: string;
  chapterId: string;
  status: 'locked' | 'available' | 'completed';
  completedAt: string | null;
  attempts: number;
  hintsUsed: number;
  bestDurationMs: number | null;
}

export interface ChapterProgressSummary {
  chapterId: string;
  number: number;
  title: string;
  unlocked: boolean;
  completed: boolean;
  completedMissions: number;
  totalMissions: number;
}

export interface XpHistoryItem {
  id: string;
  sourceType: 'mission' | 'chapter_bonus' | 'daily_challenge' | 'achievement';
  sourceId: string;
  amount: number;
  description: string;
  createdAt: string;
}

export interface AchievementDefinition {
  id: string;
  code: string;
  title: string;
  description: string;
  category: 'investigation' | 'mastery' | 'consistency' | 'story';
  icon: string;
  xpBonus: number;
}

export interface UserAchievementItem extends AchievementDefinition {
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface MissionCompleteResponse {
  alreadyCompleted: boolean;
  xpAwarded: number;
  chapterBonusAwarded: number;
  chapterCompleted: boolean;
  nextChapterUnlocked: string | null;
  newTotalXp: number;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
  rankTitle: string;
  streakUpdated: {
    currentStreak: number;
    longestStreak: number;
  };
  newlyUnlockedAchievements: AchievementDefinition[];
}

// --- Leaderboards ---

export type LeaderboardScope = 'global' | 'class' | 'weekly';

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  level: number;
  rankTitle: string;
  xp: number;
  achievementCount: number;
  missionsCompleted: number;
  isCurrentUser?: boolean;
}

export interface LeaderboardResponse {
  scope: LeaderboardScope;
  className?: string | null;
  page: number;
  pageSize: number;
  total: number;
  entries: LeaderboardEntry[];
  currentUserRank: number | null;
}

// --- Teacher Administration ---

export interface TeacherClassSummary {
  id: string;
  name: string;
  code: string;
  description: string;
  studentCount: number;
  avgXp: number;
  createdAt: string;
}

export interface TeacherStudentSummary {
  id: string;
  username: string;
  displayName: string;
  classId: string | null;
  className: string | null;
  totalXp: number;
  level: number;
  rankTitle: string;
  missionsCompleted: number;
  currentStreak: number;
  lastActiveAt: string | null;
  createdAt: string;
}

export interface TeacherAssignmentSummary {
  id: string;
  classId: string;
  className: string;
  missionId: string;
  missionTitle: string;
  dueDate: string | null;
  notes: string;
  completedCount: number;
  totalStudents: number;
  createdAt: string;
}

export interface AccessCodeSummary {
  id: string;
  code: string;
  classId: string | null;
  className: string | null;
  maxUses: number;
  usesCount: number;
  expiresAt: string | null;
  active: boolean;
  createdAt: string;
}

export interface TeacherSubmissionSummary {
  id: string;
  studentId: string;
  studentDisplayName: string;
  missionId: string;
  missionTitle: string;
  sqlQuery: string;
  passed: boolean;
  hintsUsed: number;
  executionMs: number;
  createdAt: string;
}

export interface TeacherAnalyticsResponse {
  totalStudents: number;
  totalClasses: number;
  activeToday: number;
  totalSubmissions: number;
  passRatePercent: number;
  avgXp: number;
  chapterCompletionRates: {
    chapterId: string;
    chapterNumber: number;
    title: string;
    completedByCount: number;
  }[];
  recentActivity: TeacherSubmissionSummary[];
}

export interface DailyChallengeSummary {
  dateKey: string;
  mission: MissionDefinition;
  dataset: MissionDataset;
  completedToday: boolean;
  xpReward: number;
}
