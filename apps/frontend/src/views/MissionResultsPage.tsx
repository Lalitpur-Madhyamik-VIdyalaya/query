'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CHAPTERS, MISSIONS, getCharacter, getMissionById } from '@query/story-content';
import { useAuth } from '../features/auth/AuthContext';

export function MissionResultsPage() {
  const params = useParams<{ missionId: string }>();
  const missionId = params?.missionId;
  const { lastMissionResult } = useAuth();

  const matchesState = lastMissionResult?.mission.id === missionId ? lastMissionResult : null;
  const mission = matchesState?.mission ?? (missionId ? getMissionById(missionId) : undefined);
  const completion = matchesState?.completion;
  const chapter =
    matchesState?.chapter ??
    (mission ? CHAPTERS.find((c) => c.id === mission.chapterId) ?? null : null);

  if (!mission) {
    return (
      <div className="mx-auto max-w-3xl p-8 text-center space-y-4">
        <p className="text-sm text-[#929BAC]">Mission results not found.</p>
        <Link href="/dashboard" className="font-mono text-xs text-[#7895FF] hover:underline">
          Return to Command Center
        </Link>
      </div>
    );
  }

  const speaker = getCharacter(mission.debriefSpeakerId);
  const currentIdx = MISSIONS.findIndex((m) => m.id === mission.id);
  const nextMission =
    !matchesState?.isDaily && currentIdx >= 0 && currentIdx + 1 < MISSIONS.length
      ? MISSIONS[currentIdx + 1]
      : null;

  const totalEarned = (completion?.xpAwarded ?? 0) + (completion?.chapterBonusAwarded ?? 0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6 animate-fade-in">
      <div className="rounded border border-emerald-500/40 bg-[#151B26] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            EVIDENCE VERIFIED // {mission.evidenceTag}
          </div>
          <span className="font-mono text-xs text-[#929BAC]">{mission.code}</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[#F1F3F8]">{mission.title}</h1>
          <p className="mt-1 text-xs text-[#929BAC]">
            {completion?.alreadyCompleted
              ? 'Mission re-verified. Original QXP reward was previously credited.'
              : 'Mission logged to DATA BUREAU permanent dossier.'}
          </p>
        </div>

        {completion && (
          <div className="grid gap-3 sm:grid-cols-3 pt-2">
            <div className="rounded border border-[#7895FF]/40 bg-[#11151D] p-4 animate-xp-pulse">
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#929BAC]">
                <Zap className="h-3.5 w-3.5 text-[#7895FF]" />
                QXP AWARDED
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#7895FF]">
                +{totalEarned}
              </div>
              {completion.chapterBonusAwarded > 0 && (
                <div className="mt-0.5 font-mono text-[10px] text-emerald-400">
                  Includes +{completion.chapterBonusAwarded} Chapter Bonus
                </div>
              )}
            </div>

            <div className="rounded border border-[#252D3A] bg-[#11151D] p-4">
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#929BAC]">
                <Sparkles className="h-3.5 w-3.5 text-[#9B83FF]" />
                CLEARANCE LEVEL
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#F1F3F8]">
                LVL {completion.newLevel}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[#929BAC]">
                {completion.leveledUp ? 'LEVEL UP!' : completion.rankTitle}
              </div>
            </div>

            <div className="rounded border border-[#252D3A] bg-[#11151D] p-4">
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#929BAC]">
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                ACTIVE STREAK
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#F1F3F8]">
                {completion.streakUpdated.currentStreak}d
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-[#929BAC]">
                Best: {completion.streakUpdated.longestStreak} days
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="rounded border border-[#252D3A] bg-[#11151D] p-5 space-y-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded border font-mono text-xs font-bold"
            style={{
              borderColor: `${speaker.accentColor}66`,
              backgroundColor: `${speaker.accentColor}15`,
              color: speaker.accentColor,
            }}
          >
            {speaker.initials}
          </div>
          <div>
            <div className="text-sm font-semibold text-[#F1F3F8]">{speaker.name}</div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#929BAC]">
              POST-OPERATION DEBRIEF
            </div>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-[#F1F3F8]">“{mission.debriefMessage}”</p>
      </div>

      {completion?.chapterCompleted && chapter && (
        <div className="rounded border border-[#9B83FF]/50 bg-[#9B83FF]/10 p-5 space-y-2">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#9B83FF]">
            <ShieldCheck className="h-4 w-4" />
            CHAPTER 0{chapter.number} CLEARED — EVIDENCE LOGGED
          </div>
          <div className="text-sm font-semibold text-[#F1F3F8]">
            {chapter.evidenceUnlocked.code}: {chapter.evidenceUnlocked.title}
          </div>
          <p className="text-xs leading-relaxed text-[#929BAC]">
            {chapter.evidenceUnlocked.summary}
          </p>
        </div>
      )}

      {completion && completion.newlyUnlockedAchievements.length > 0 && (
        <div className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#7895FF]">
            <Award className="h-4 w-4" />
            New Achievement Badges Unlocked
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {completion.newlyUnlockedAchievements.map((ach) => (
              <div
                key={ach.id}
                className="rounded border border-[#7895FF]/40 bg-[#11151D] p-3.5 flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-semibold text-[#F1F3F8]">{ach.title}</div>
                  <div className="text-[11px] text-[#929BAC]">{ach.description}</div>
                </div>
                <span className="font-mono text-xs font-bold text-[#7895FF] ml-2">
                  +{ach.xpBonus}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <Link
          href="/dashboard"
          className="rounded border border-[#252D3A] bg-[#11151D] px-4 py-2.5 text-xs font-medium text-[#F1F3F8] hover:border-[#7895FF]/50"
        >
          Command Center
        </Link>

        <div className="flex items-center gap-3">
          {completion?.nextChapterUnlocked ? (
            <Link
              href={`/chapters/${completion.nextChapterUnlocked}/dialogue`}
              className="inline-flex items-center gap-2 rounded bg-[#7895FF] px-5 py-2.5 text-xs font-semibold text-[#090B10] hover:bg-[#8DA5FF]"
            >
              Start Next Chapter Briefing
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : nextMission ? (
            <Link
              href={`/missions/${nextMission.id}/briefing`}
              className="inline-flex items-center gap-2 rounded bg-[#7895FF] px-5 py-2.5 text-xs font-semibold text-[#090B10] hover:bg-[#8DA5FF]"
            >
              Next Operation: {nextMission.code}
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <Link
              href="/story"
              className="inline-flex items-center gap-2 rounded bg-[#9B83FF] px-5 py-2.5 text-xs font-semibold text-[#090B10] hover:bg-[#AC96FF]"
            >
              Choose Final Protocol Ending
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
