'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Database, Target, Terminal } from 'lucide-react';
import type { ChapterDefinition, MissionDataset, MissionDefinition } from '@query/shared-types';
import { apiRequest } from '../lib/api';
import { DifficultyBadge, ErrorBanner, LoadingState } from '../components/UiPrimitives';

interface MissionDetailResponse {
  mission: MissionDefinition;
  chapter: ChapterDefinition | null;
  dataset: MissionDataset;
  completed: boolean;
}

export function MissionBriefingPage() {
  const { missionId } = useParams<{ missionId: string }>();
  const [data, setData] = useState<MissionDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!missionId) return;
    apiRequest<MissionDetailResponse>(`/api/missions/${missionId}`)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load briefing.'))
      .finally(() => setLoading(false));
  }, [missionId]);

  if (loading) return <LoadingState label="Loading operation briefing..." />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <ErrorBanner message={error ?? 'Mission not found.'} />
      </div>
    );
  }

  const { mission, chapter, dataset, completed } = data;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      <Link
        href={chapter ? `/chapters/${chapter.id}` : '/story'}
        className="inline-flex items-center gap-1.5 font-mono text-xs text-[#929BAC] hover:text-[#F1F3F8]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to {chapter ? `Chapter 0${chapter.number}` : 'Story Map'}
      </Link>

      <div className="rounded border border-[#252D3A] bg-[#151B26] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252D3A] pb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs font-bold text-[#7895FF]">{mission.code}</span>
            <DifficultyBadge difficulty={mission.difficulty} />
            <span className="font-mono text-xs text-[#929BAC]">+{mission.xpReward} QXP</span>
            {completed && (
              <span className="font-mono text-[11px] uppercase text-emerald-400">• Verified</span>
            )}
          </div>
          <span className="font-mono text-[11px] text-[#929BAC]">{dataset.databaseName}</span>
        </div>

        <h1 className="text-2xl font-bold text-[#F1F3F8]">{mission.title}</h1>

        <div className="space-y-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-wider text-[#929BAC] mb-1">
              Intelligence Context
            </div>
            <p className="text-sm leading-relaxed text-[#F1F3F8]">{mission.storyContext}</p>
          </div>

          <div className="rounded border border-[#7895FF]/35 bg-[#11151D] p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#7895FF]">
              <Target className="h-4 w-4" />
              SQL Objective
            </div>
            <p className="text-sm text-[#F1F3F8] leading-relaxed">{mission.objective}</p>
          </div>
        </div>

        {/* Target Database Schema Preview */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#929BAC]">
            <Database className="h-3.5 w-3.5 text-[#7895FF]" />
            Mounted Sandbox Tables ({dataset.tables.length})
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {dataset.tables.map((t) => (
              <div
                key={t.name}
                className="rounded border border-[#252D3A] bg-[#11151D] p-3.5 space-y-2"
              >
                <div className="font-mono text-xs font-semibold text-[#7895FF]">{t.name}</div>
                <p className="text-[11px] text-[#929BAC]">{t.description}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {t.columns.map((col) => (
                    <span
                      key={col.name}
                      className="rounded bg-[#090B10] px-1.5 py-0.5 font-mono text-[10px] text-[#F1F3F8]"
                    >
                      {col.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end border-t border-[#252D3A] pt-4">
          <Link
            href={`/missions/${mission.id}/play`}
            className="inline-flex items-center gap-2 rounded bg-[#7895FF] px-6 py-2.5 text-sm font-semibold text-[#090B10] hover:bg-[#8DA5FF] transition-colors"
          >
            <Terminal className="h-4 w-4" />
            Launch SQL Playground
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
