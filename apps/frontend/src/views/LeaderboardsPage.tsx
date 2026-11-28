'use client';

import React, { useEffect, useState } from 'react';
import { Award, ChevronLeft, ChevronRight, Trophy, Users } from 'lucide-react';
import type { LeaderboardResponse, LeaderboardScope } from '@query/shared-types';
import { apiRequest } from '../lib/api';
import { ErrorBanner, LoadingState } from '../components/UiPrimitives';

export function LeaderboardsPage() {
  const [scope, setScope] = useState<LeaderboardScope>('global');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    apiRequest<LeaderboardResponse>(`/api/leaderboards/${scope}?page=${page}&pageSize=15`)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load leaderboard.'))
      .finally(() => setLoading(false));
  }, [scope, page]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#252D3A] pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#7895FF]">
            DATA BUREAU // OPERATIVE RANKINGS
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#F1F3F8]">Leaderboards</h1>
          <p className="mt-1 text-xs text-[#929BAC]">
            Rankings display operative display names only. No private account credentials are ever
            exposed.
          </p>
        </div>
        {data?.currentUserRank && (
          <div className="rounded border border-[#7895FF]/40 bg-[#7895FF]/10 px-3.5 py-2 font-mono text-xs text-[#7895FF]">
            Your Rank: #{data.currentUserRank}
          </div>
        )}
      </div>

      {/* Scope Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'global', label: 'All-Time Global', icon: Trophy },
            { id: 'class', label: 'My Class', icon: Users },
            { id: 'weekly', label: 'Weekly Sprint (7d)', icon: Award },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setScope(tab.id);
                setPage(1);
              }}
              className={`inline-flex items-center gap-2 rounded border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                scope === tab.id
                  ? 'border-[#7895FF] bg-[#7895FF]/15 text-[#7895FF]'
                  : 'border-[#252D3A] bg-[#11151D] text-[#929BAC] hover:text-[#F1F3F8]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && <ErrorBanner message={error} />}
      {loading ? (
        <LoadingState label="Compiling leaderboard rankings..." />
      ) : data ? (
        <div className="rounded border border-[#252D3A] bg-[#151B26] overflow-hidden">
          {scope === 'class' && data.className && (
            <div className="border-b border-[#252D3A] bg-[#11151D] px-4 py-2.5 font-mono text-xs text-[#7895FF]">
              CLASS COHORT: {data.className}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#252D3A] bg-[#11151D] font-mono text-[11px] uppercase text-[#929BAC]">
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Operative</th>
                  <th className="px-4 py-3">Level / Title</th>
                  <th className="px-4 py-3 text-right">
                    {scope === 'weekly' ? 'Weekly QXP' : 'Total QXP'}
                  </th>
                  <th className="px-4 py-3 text-right">Badges</th>
                  <th className="px-4 py-3 text-right">Missions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252D3A]">
                {data.entries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[#929BAC]">
                      {scope === 'class'
                        ? 'You are not currently assigned to a class cohort.'
                        : 'No operatives ranked yet.'}
                    </td>
                  </tr>
                ) : (
                  data.entries.map((entry) => (
                    <tr
                      key={entry.userId}
                      className={
                        entry.isCurrentUser
                          ? 'bg-[#7895FF]/10'
                          : 'hover:bg-[#11151D]/60 transition-colors'
                      }
                    >
                      <td className="px-4 py-3 font-mono font-bold text-[#7895FF]">
                        #{entry.rank}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#F1F3F8]">
                        {entry.displayName}
                        {entry.isCurrentUser && (
                          <span className="ml-2 rounded bg-[#7895FF]/20 px-1.5 py-0.5 font-mono text-[10px] text-[#7895FF]">
                            YOU
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-[#929BAC]">
                        LVL {entry.level} • {entry.rankTitle}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-[#F1F3F8]">
                        {entry.xp} QXP
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#929BAC]">
                        {entry.achievementCount}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-[#929BAC]">
                        {entry.missionsCompleted}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-[#252D3A] bg-[#11151D] px-4 py-3 font-mono text-xs text-[#929BAC]">
            <span>
              Page {data.page} of {totalPages} ({data.total} operatives)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded border border-[#252D3A] bg-[#151B26] px-2.5 py-1 text-[#F1F3F8] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded border border-[#252D3A] bg-[#151B26] px-2.5 py-1 text-[#F1F3F8] disabled:opacity-40 cursor-pointer"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
