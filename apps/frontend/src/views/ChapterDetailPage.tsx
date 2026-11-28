'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  MessageSquare,
  Terminal,
} from 'lucide-react';
import type { ChapterDefinition, MissionDefinition } from '@query/shared-types';
import { apiRequest } from '../lib/api';
import {
  DifficultyBadge,
  ErrorBanner,
  LoadingState,
  StatusBadge,
} from '../components/UiPrimitives';

interface ChapterDetailResponse {
  chapter: ChapterDefinition & {
    unlocked: boolean;
    completed: boolean;
    completedMissions: number;
    totalMissions: number;
  };
  missions: (MissionDefinition & { status: 'locked' | 'available' | 'completed' })[];
}

export function ChapterDetailPage() {
  const { chapterId } = useParams<{ chapterId: string }>();
  const [data, setData] = useState<ChapterDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!chapterId) return;
    apiRequest<ChapterDetailResponse>(`/api/chapters/${chapterId}`)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load chapter.'))
      .finally(() => setLoading(false));
  }, [chapterId]);

  if (loading) return <LoadingState label="Opening chapter dossier..." />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <ErrorBanner message={error ?? 'Chapter not found.'} />
      </div>
    );
  }

  const { chapter, missions } = data;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      <Link
        href="/story"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-[#929BAC] hover:text-[#F1F3F8]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Story Map
      </Link>

      {/* Chapter Header Dossier */}
      <div className="rounded border border-[#252D3A] bg-[#151B26] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-xs uppercase tracking-widest text-[#7895FF]">
            CHAPTER 0{chapter.number} // {chapter.location}
          </div>
          <span className="font-mono text-xs text-[#929BAC]">{chapter.incidentTimestamp}</span>
        </div>

        <h1 className="text-2xl font-bold text-[#F1F3F8]">{chapter.title}</h1>
        <p className="text-sm leading-relaxed text-[#929BAC]">{chapter.classifiedDossier}</p>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#252D3A] pt-4">
          <div className="flex flex-wrap gap-1.5">
            {chapter.sqlConcepts.map((c) => (
              <span
                key={c}
                className="rounded border border-[#252D3A] bg-[#11151D] px-2 py-0.5 font-mono text-[11px] text-[#F1F3F8]"
              >
                {c}
              </span>
            ))}
          </div>
          <Link
            href={`/chapters/${chapter.id}/dialogue`}
            className="inline-flex items-center gap-2 rounded border border-[#7895FF]/40 bg-[#7895FF]/10 px-3.5 py-2 text-xs font-medium text-[#7895FF] hover:bg-[#7895FF]/20 transition-colors"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Read Character Briefing
          </Link>
        </div>
      </div>

      {/* Missions List */}
      <div className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-widest text-[#929BAC]">
          Operations ({chapter.completedMissions}/{chapter.totalMissions} Verified)
        </h2>

        {missions.map((m) => (
          <div
            key={m.id}
            className="rounded border border-[#252D3A] bg-[#151B26] p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-[#7895FF]">{m.code}</span>
                <DifficultyBadge difficulty={m.difficulty} />
                <StatusBadge status={m.status} />
                <span className="font-mono text-xs text-[#929BAC]">+{m.xpReward} QXP</span>
              </div>
              <h3 className="text-base font-semibold text-[#F1F3F8]">{m.title}</h3>
              <p className="text-xs text-[#929BAC] max-w-2xl">{m.briefing}</p>
            </div>

            <div className="shrink-0">
              {m.status === 'locked' ? (
                <span className="inline-flex items-center gap-1.5 rounded border border-[#252D3A] bg-[#11151D] px-4 py-2 text-xs text-[#929BAC]">
                  <Lock className="h-3.5 w-3.5" />
                  Locked
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href={`/missions/${m.id}/briefing`}
                    className="rounded border border-[#252D3A] bg-[#11151D] px-3 py-2 text-xs text-[#F1F3F8] hover:border-[#7895FF]/50"
                  >
                    Briefing
                  </Link>
                  <Link
                    href={`/missions/${m.id}/play`}
                    className="inline-flex items-center gap-1.5 rounded bg-[#7895FF] px-4 py-2 text-xs font-semibold text-[#090B10] hover:bg-[#8DA5FF]"
                  >
                    <Terminal className="h-3.5 w-3.5" />
                    {m.status === 'completed' ? 'Replay' : 'Open Terminal'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
