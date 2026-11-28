'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flame,
  Map,
  Terminal,
  Trophy,
  Zap,
} from 'lucide-react';
import { calculateLevelInfo } from '@query/shared-types';
import type {
  ChapterProgressSummary,
  DailyChallengeSummary,
  LeaderboardResponse,
  UserAchievementItem,
} from '@query/shared-types';
import { CHAPTERS, getMissionById } from '@query/story-content';
import { apiRequest } from '../lib/api';
import { useAuth } from '../features/auth/AuthContext';
import { DifficultyBadge, ErrorBanner, LoadingState } from '../components/UiPrimitives';

interface ProgressResponse {
  chapters: ChapterProgressSummary[];
  nextMissionId: string;
  completedStoryCount: number;
  totalStoryCount: number;
}

interface ProfileResponse {
  missionsCompleted: number;
  totalMissions: number;
  achievementsUnlocked: number;
  totalAchievements: number;
  recentActivity: {
    id: string;
    missionId: string;
    passed: boolean;
    executionMs: number;
    createdAt: string;
  }[];
}

export function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<ProgressResponse | null>(null);
  const [profileData, setProfileData] = useState<ProfileResponse | null>(null);
  const [daily, setDaily] = useState<DailyChallengeSummary | null>(null);
  const [achievements, setAchievements] = useState<UserAchievementItem[]>([]);
  const [globalRank, setGlobalRank] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [prog, prof, dailyRes, achRes, lbRes] = await Promise.all([
          apiRequest<ProgressResponse>('/api/student/progress'),
          apiRequest<ProfileResponse>('/api/student/profile'),
          apiRequest<DailyChallengeSummary>('/api/student/daily'),
          apiRequest<{ achievements: UserAchievementItem[] }>('/api/student/achievements'),
          apiRequest<LeaderboardResponse>('/api/leaderboards/global?page=1&pageSize=5'),
        ]);
        if (!active) return;
        setProgress(prog);
        setProfileData(prof);
        setDaily(dailyRes);
        setAchievements(achRes.achievements.filter((a) => a.unlocked).slice(0, 4));
        setGlobalRank(lbRes.currentUserRank);
        refreshUser();
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load command center.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [refreshUser]);

  if (loading) return <LoadingState label="Syncing DATA BUREAU command telemetry..." />;
  if (error || !user || !progress) {
    return (
      <div className="mx-auto max-w-6xl p-6">
        <ErrorBanner message={error ?? 'Unable to load dashboard.'} />
      </div>
    );
  }

  const levelInfo = calculateLevelInfo(user.totalXp);
  const nextMission = getMissionById(progress.nextMissionId);
  const currentChapterSummary =
    progress.chapters.find((c) => c.unlocked && !c.completed) ??
    progress.chapters[progress.chapters.length - 1];
  const currentChapterDef = CHAPTERS.find((c) => c.id === currentChapterSummary?.chapterId) ?? CHAPTERS[0];
  const storyPercent = Math.round(
    (progress.completedStoryCount / Math.max(1, progress.totalStoryCount)) * 100
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      {/* Top Greeting & Primary Action */}
      <div className="rounded border border-[#252D3A] bg-[#151B26] p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#7895FF]">
              <span>DATA BUREAU // COMMAND CENTER</span>
              {user.className && (
                <>
                  <span className="text-[#252D3A]">•</span>
                  <span className="text-[#929BAC]">{user.className}</span>
                </>
              )}
            </div>
            <h1 className="text-2xl font-bold text-[#F1F3F8]">
              Welcome back, {user.displayName}
            </h1>
            <p className="text-sm text-[#929BAC]">
              Active Case:{' '}
              <span className="text-[#F1F3F8] font-medium">
                Chapter 0{currentChapterDef.number} — {currentChapterDef.title}
              </span>
              {nextMission && (
                <>
                  {' '}
                  • Next Operation:{' '}
                  <span className="font-mono text-[#7895FF]">
                    {nextMission.code} {nextMission.title}
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={nextMission ? `/missions/${nextMission.id}/briefing` : '/story'}
              className="inline-flex items-center gap-2 rounded bg-[#7895FF] px-5 py-3 text-sm font-semibold text-[#090B10] hover:bg-[#8DA5FF] transition-colors"
            >
              <Terminal className="h-4 w-4" />
              Continue Investigation
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/chapters/${currentChapterDef.id}/dialogue`}
              className="inline-flex items-center gap-2 rounded border border-[#252D3A] bg-[#11151D] px-4 py-3 text-xs font-medium text-[#F1F3F8] hover:border-[#7895FF]/50 transition-colors"
            >
              Chapter Briefing
            </Link>
          </div>
        </div>

        {/* XP Level Progress Bar */}
        <div className="mt-6 border-t border-[#252D3A] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-[#F1F3F8]">
                LEVEL {levelInfo.level}
              </span>
              <span className="rounded border border-[#7895FF]/35 bg-[#7895FF]/10 px-2 py-0.5 font-mono text-[11px] text-[#7895FF]">
                {levelInfo.rank.title}
              </span>
            </div>
            <span className="font-mono text-[#929BAC]">
              {user.totalXp} QXP total • {levelInfo.xpNeededForNext - levelInfo.xpIntoLevel} QXP to
              Level {levelInfo.level + 1}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded bg-[#11151D] border border-[#252D3A]">
            <div
              className="h-full bg-[#7895FF] transition-all duration-500"
              style={{ width: `${levelInfo.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Key Metrics Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded border border-[#252D3A] bg-[#151B26] p-4">
          <div className="flex items-center justify-between text-xs text-[#929BAC]">
            <span>Total QXP</span>
            <Zap className="h-4 w-4 text-[#7895FF]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#F1F3F8]">
            {user.totalXp}
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#929BAC]">{levelInfo.rank.badgeCode} • {levelInfo.rank.title}</div>
        </div>

        <div className="rounded border border-[#252D3A] bg-[#151B26] p-4">
          <div className="flex items-center justify-between text-xs text-[#929BAC]">
            <span>Investigation Streak</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#F1F3F8]">
            {user.currentStreak} <span className="text-sm font-normal text-[#929BAC]">days</span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#929BAC]">
            Best streak: {user.longestStreak} days
          </div>
        </div>

        <div className="rounded border border-[#252D3A] bg-[#151B26] p-4">
          <div className="flex items-center justify-between text-xs text-[#929BAC]">
            <span>Missions Verified</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#F1F3F8]">
            {progress.completedStoryCount}
            <span className="text-sm font-normal text-[#929BAC]">/{progress.totalStoryCount}</span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-[#929BAC]">{storyPercent}% of The Lost Database</div>
        </div>

        <div className="rounded border border-[#252D3A] bg-[#151B26] p-4">
          <div className="flex items-center justify-between text-xs text-[#929BAC]">
            <span>Global Standing</span>
            <Trophy className="h-4 w-4 text-[#9B83FF]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-[#F1F3F8]">
            {globalRank ? `#${globalRank}` : '—'}
          </div>
          <Link href="/leaderboards" className="mt-1 inline-block font-mono text-[11px] text-[#7895FF] hover:underline">
            View Class &amp; Global Rankings →
          </Link>
        </div>
      </div>

      {/* Main Grid: Story Progress + Daily Challenge + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left 7 cols: Chapter Progression Overview */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded border border-[#252D3A] bg-[#151B26] p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Map className="h-4 w-4 text-[#7895FF]" />
                <h2 className="text-sm font-semibold text-[#F1F3F8]">Story Progression</h2>
              </div>
              <Link href="/story" className="font-mono text-xs text-[#7895FF] hover:underline">
                Full Story Map →
              </Link>
            </div>

            <div className="space-y-2.5">
              {progress.chapters.slice(0, 5).map((ch) => (
                <Link
                  key={ch.chapterId}
                  href={ch.unlocked ? `/chapters/${ch.chapterId}` : '/story'}
                  className={`flex items-center justify-between rounded border px-3.5 py-2.5 transition-colors ${
                    ch.unlocked
                      ? 'border-[#252D3A] bg-[#11151D] hover:border-[#7895FF]/50'
                      : 'border-[#252D3A]/60 bg-[#090B10]/60 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-[#7895FF]">0{ch.number}</span>
                    <span className="truncate text-xs font-medium text-[#F1F3F8]">{ch.title}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-[11px] text-[#929BAC]">
                      {ch.completedMissions}/{ch.totalMissions}
                    </span>
                    <span
                      className={`font-mono text-[10px] uppercase ${
                        ch.completed
                          ? 'text-emerald-400'
                          : ch.unlocked
                            ? 'text-[#7895FF]'
                            : 'text-[#929BAC]'
                      }`}
                    >
                      {ch.completed ? 'Cleared' : ch.unlocked ? 'Open' : 'Locked'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="rounded border border-[#252D3A] bg-[#151B26] p-5">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="h-4 w-4 text-[#7895FF]" />
              <h2 className="text-sm font-semibold text-[#F1F3F8]">Recent Terminal Activity</h2>
            </div>

            {profileData && profileData.recentActivity.length > 0 ? (
              <div className="divide-y divide-[#252D3A]">
                {profileData.recentActivity.slice(0, 5).map((act) => {
                  const m = getMissionById(act.missionId);
                  return (
                    <div key={act.id} className="flex items-center justify-between py-2.5 text-xs">
                      <div className="min-w-0">
                        <span className="font-mono text-[#7895FF] mr-2">
                          {m?.code ?? act.missionId}
                        </span>
                        <span className="text-[#F1F3F8]">{m?.title ?? 'Query Execution'}</span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 font-mono text-[11px]">
                        <span className="text-[#929BAC]">{act.executionMs}ms</span>
                        <span className={act.passed ? 'text-emerald-400' : 'text-amber-400'}>
                          {act.passed ? 'PASS' : 'ATTEMPT'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#929BAC]">
                No SQL queries executed yet. Launch your first mission to begin the audit trail.
              </p>
            )}
          </div>
        </div>

        {/* Right 5 cols: Daily Challenge + Achievements */}
        <div className="lg:col-span-5 space-y-6">
          {/* Daily Challenge */}
          {daily && (
            <div className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#9B83FF]">
                  DAILY INTERCEPT // {daily.dateKey}
                </span>
                <span className="font-mono text-xs text-[#7895FF]">+{daily.xpReward} QXP</span>
              </div>
              <h3 className="text-base font-semibold text-[#F1F3F8]">{daily.mission.title}</h3>
              <p className="text-xs leading-relaxed text-[#929BAC]">
                {daily.mission.storyContext}
              </p>
              <div className="flex items-center justify-between pt-2">
                <DifficultyBadge difficulty={daily.mission.difficulty} />
                <Link
                  href="/daily"
                  className={`inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold transition-colors ${
                    daily.completedToday
                      ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                      : 'bg-[#9B83FF] text-[#090B10] hover:bg-[#AC96FF]'
                  }`}
                >
                  {daily.completedToday ? 'Completed Today' : 'Run Daily Intercept'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* Recent Achievements */}
          <div className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-[#7895FF]" />
                <h2 className="text-sm font-semibold text-[#F1F3F8]">Recent Badges</h2>
              </div>
              <Link href="/achievements" className="font-mono text-xs text-[#7895FF] hover:underline">
                {profileData?.achievementsUnlocked ?? 0}/{profileData?.totalAchievements ?? 12} →
              </Link>
            </div>

            {achievements.length > 0 ? (
              <div className="space-y-2.5">
                {achievements.map((ach) => (
                  <div
                    key={ach.id}
                    className="flex items-center justify-between rounded border border-[#252D3A] bg-[#11151D] px-3 py-2.5"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#F1F3F8]">{ach.title}</div>
                      <div className="text-[11px] text-[#929BAC]">{ach.description}</div>
                    </div>
                    <span className="font-mono text-[11px] text-[#7895FF] shrink-0 ml-2">
                      +{ach.xpBonus}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded border border-dashed border-[#252D3A] bg-[#11151D] p-4 text-center text-xs text-[#929BAC]">
                Execute your first query to unlock the{' '}
                <span className="font-mono text-[#F1F3F8]">FIRST QUERY</span> badge.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
