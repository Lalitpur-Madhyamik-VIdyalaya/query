'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Flame, Settings, Shield, Zap } from 'lucide-react';
import { RANKS, calculateLevelInfo } from '@query/shared-types';
import type { XpHistoryItem } from '@query/shared-types';
import { apiRequest } from '../lib/api';
import { useAuth } from '../features/auth/AuthContext';
import { ErrorBanner, LoadingState } from '../components/UiPrimitives';

interface XpResponse {
  totalXp: number;
  history: XpHistoryItem[];
}

export function ProfilePage() {
  const { user } = useAuth();
  const [xpData, setXpData] = useState<XpResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<XpResponse>('/api/student/xp')
      .then(setXpData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load profile.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Loading operative dossier..." />;
  if (error || !user) {
    return (
      <div className="mx-auto max-w-5xl p-6">
        <ErrorBanner message={error ?? 'Unable to load profile.'} />
      </div>
    );
  }

  const levelInfo = calculateLevelInfo(user.totalXp);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      {/* Operative Card */}
      <div className="rounded border border-[#252D3A] bg-[#151B26] p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded border border-[#7895FF]/50 bg-[#11151D] font-mono text-lg font-bold text-[#7895FF]">
            {user.displayName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-[#7895FF]">
              {levelInfo.rank.badgeCode} // {levelInfo.rank.title}
            </div>
            <h1 className="text-xl font-bold text-[#F1F3F8]">{user.displayName}</h1>
            <p className="font-mono text-xs text-[#929BAC]">
              @{user.username} {user.className ? `• ${user.className}` : ''}
            </p>
          </div>
        </div>

        <Link
          href="/settings"
          className="inline-flex items-center gap-2 rounded border border-[#252D3A] bg-[#11151D] px-4 py-2 text-xs font-medium text-[#F1F3F8] hover:border-[#7895FF]/50"
        >
          <Settings className="h-3.5 w-3.5" />
          Account Settings
        </Link>
      </div>

      {/* Rank Ladder */}
      <div className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4 text-[#7895FF]" />
          <h2 className="text-sm font-semibold text-[#F1F3F8]">DATA BUREAU Rank Ladder</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RANKS.map((r) => {
            const achieved = user.totalXp >= r.minXp;
            return (
              <div
                key={r.badgeCode}
                className={`rounded border p-3.5 ${
                  achieved
                    ? 'border-[#7895FF]/45 bg-[#11151D]'
                    : 'border-[#252D3A] bg-[#090B10]/60 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className={achieved ? 'text-[#7895FF]' : 'text-[#929BAC]'}>
                    {r.badgeCode}
                  </span>
                  <span className="text-[#929BAC]">{r.minXp} QXP</span>
                </div>
                <div className="mt-1 text-sm font-semibold text-[#F1F3F8]">{r.title}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* QXP Ledger History */}
      <div className="rounded border border-[#252D3A] bg-[#151B26] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-[#7895FF]" />
            <h2 className="text-sm font-semibold text-[#F1F3F8]">QXP Ledger History</h2>
          </div>
          <div className="inline-flex items-center gap-1.5 font-mono text-xs text-amber-400">
            <Flame className="h-3.5 w-3.5" />
            {user.currentStreak}d streak
          </div>
        </div>

        {xpData && xpData.history.length > 0 ? (
          <div className="divide-y divide-[#252D3A]">
            {xpData.history.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2.5 text-xs">
                <div>
                  <div className="text-[#F1F3F8] font-medium">{item.description}</div>
                  <div className="font-mono text-[10px] uppercase text-[#929BAC]">
                    {item.sourceType.replace('_', ' ')} •{' '}
                    {new Date(item.createdAt).toLocaleString()}
                  </div>
                </div>
                <span className="font-mono font-bold text-[#7895FF]">+{item.amount} QXP</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#929BAC]">No QXP awards recorded yet.</p>
        )}
      </div>
    </div>
  );
}
