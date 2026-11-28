'use client';

import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { UserAchievementItem } from '@query/shared-types';
import { apiRequest } from '../lib/api';
import { ErrorBanner, LoadingState } from '../components/UiPrimitives';

interface AchievementsResponse {
  unlockedCount: number;
  totalCount: number;
  achievements: UserAchievementItem[];
}

interface TierTheme {
  label: string;
  rimId: string;
  rimLight: string;
  rimDark: string;
  enamelTop: string;
  enamelBottom: string;
  accentText: string;
  badgeBorder: string;
  gemBg: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CATEGORY_THEMES: Record<string, TierTheme> = {
  investigation: {
    label: 'Investigation',
    rimId: 'rim-sapphire',
    rimLight: '#93C5FD',
    rimDark: '#2563EB',
    enamelTop: '#162547',
    enamelBottom: '#0C1428',
    accentText: 'text-sky-300',
    badgeBorder: 'border-sky-400/40 hover:border-sky-300/80',
    gemBg: 'bg-sky-500/15 border-sky-400/50 text-sky-300',
    icon: Search,
  },
  mastery: {
    label: 'Mastery',
    rimId: 'rim-gold',
    rimLight: '#FDE68A',
    rimDark: '#B45309',
    enamelTop: '#33240E',
    enamelBottom: '#1A1207',
    accentText: 'text-amber-300',
    badgeBorder: 'border-amber-400/50 hover:border-amber-300/90',
    gemBg: 'bg-amber-500/15 border-amber-400/50 text-amber-300',
    icon: Crown,
  },
  consistency: {
    label: 'Consistency',
    rimId: 'rim-emerald',
    rimLight: '#6EE7B7',
    rimDark: '#047857',
    enamelTop: '#0E2E24',
    enamelBottom: '#071913',
    accentText: 'text-emerald-300',
    badgeBorder: 'border-emerald-400/40 hover:border-emerald-300/80',
    gemBg: 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300',
    icon: Flame,
  },
  story: {
    label: 'Chronicle',
    rimId: 'rim-amethyst',
    rimLight: '#E9D5FF',
    rimDark: '#7E22CE',
    enamelTop: '#2B1542',
    enamelBottom: '#150A22',
    accentText: 'text-purple-300',
    badgeBorder: 'border-purple-400/40 hover:border-purple-300/80',
    gemBg: 'bg-purple-500/15 border-purple-400/50 text-purple-300',
    icon: BookOpen,
  },
};

function RpgMedallion({
  category,
  unlocked,
  idSuffix,
}: {
  category: string;
  unlocked: boolean;
  idSuffix: string;
}) {
  const theme = CATEGORY_THEMES[category] ?? CATEGORY_THEMES.investigation;
  const Icon = theme.icon;
  const gradRim = `rim-${idSuffix}`;
  const gradEnamel = `enamel-${idSuffix}`;

  return (
    <div className="relative flex h-24 w-24 items-center justify-center">
      {unlocked && (
        <div
          className="pointer-events-none absolute inset-1 rounded-full blur-md opacity-45"
          style={{ backgroundColor: theme.rimDark }}
        />
      )}

      <svg
        viewBox="0 0 100 100"
        className="h-24 w-24 drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-105"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradRim} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={unlocked ? theme.rimLight : '#4B5563'} />
            <stop offset="50%" stopColor={unlocked ? theme.rimDark : '#2B3240'} />
            <stop offset="100%" stopColor={unlocked ? theme.rimLight : '#374151'} />
          </linearGradient>
          <linearGradient id={gradEnamel} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={unlocked ? theme.enamelTop : '#161B26'} />
            <stop offset="100%" stopColor={unlocked ? theme.enamelBottom : '#0B0E14'} />
          </linearGradient>
        </defs>

        {/* Outer beveled RPG coin rim */}
        <circle cx="50" cy="50" r="46" fill={`url(#${gradRim})`} />
        {/* Dark inner groove */}
        <circle cx="50" cy="50" r="40" fill="#090D16" />
        {/* Recessed enamel medallion face */}
        <circle cx="50" cy="50" r="37" fill={`url(#${gradEnamel})`} />
        {/* Engraved inner ring */}
        <circle
          cx="50"
          cy="50"
          r="32"
          fill="none"
          stroke={unlocked ? theme.rimLight : '#4B5563'}
          strokeOpacity={unlocked ? 0.45 : 0.25}
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
        {/* Top specular glass/metal glint */}
        {unlocked && (
          <path
            d="M 22 36 A 32 32 0 0 1 78 36"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.28"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        )}
        {/* Cardinal brass rivets */}
        <circle cx="50" cy="7" r="2.2" fill={unlocked ? '#FEF3C7' : '#4B5563'} />
        <circle cx="50" cy="93" r="2.2" fill={unlocked ? '#FEF3C7' : '#4B5563'} />
        <circle cx="7" cy="50" r="2.2" fill={unlocked ? '#FEF3C7' : '#4B5563'} />
        <circle cx="93" cy="50" r="2.2" fill={unlocked ? '#FEF3C7' : '#4B5563'} />
      </svg>

      {/* Center Emblem Icon */}
      <div
        className={`absolute inset-0 flex items-center justify-center ${
          unlocked ? theme.accentText : 'text-slate-600'
        }`}
      >
        {unlocked ? <Icon className="h-8 w-8 drop-shadow" /> : <Lock className="h-7 w-7" />}
      </div>
    </div>
  );
}

export function AchievementsPage() {
  const [data, setData] = useState<AchievementsResponse | null>(null);
  const [category, setCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<AchievementsResponse>('/api/student/achievements')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load achievements.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Opening the Guild Trophy Hall..." />;
  if (error || !data) {
    return (
      <div className="mx-auto max-w-6xl p-6">
        <ErrorBanner message={error ?? 'Unable to load achievements.'} />
      </div>
    );
  }

  const categories = ['all', 'investigation', 'mastery', 'consistency', 'story'];
  const filtered =
    category === 'all'
      ? data.achievements
      : data.achievements.filter((a) => a.category === category);

  const progressPct =
    data.totalCount > 0 ? Math.round((data.unlockedCount / data.totalCount) * 100) : 0;
  const totalEarnedXp = data.achievements
    .filter((a) => a.unlocked)
    .reduce((sum, a) => sum + a.xpBonus, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-7 animate-fade-in">
      {/* Boot.dev-style RPG Hero Banner */}
      <div className="relative overflow-hidden rounded-xl border-2 border-[#C89B3C]/45 bg-gradient-to-br from-[#131C31] via-[#0F172A] to-[#0B101E] p-6 shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
        {/* Metallic corner rivets */}
        <span className="pointer-events-none absolute left-3 top-3 h-2 w-2 rounded-full bg-[#E8B949]/70" />
        <span className="pointer-events-none absolute right-3 top-3 h-2 w-2 rounded-full bg-[#E8B949]/70" />
        <span className="pointer-events-none absolute bottom-3 left-3 h-2 w-2 rounded-full bg-[#E8B949]/70" />
        <span className="pointer-events-none absolute bottom-3 right-3 h-2 w-2 rounded-full bg-[#E8B949]/70" />

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E8B949]/40 bg-[#E8B949]/10 px-3 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#F5C451]">
              <Trophy className="h-3.5 w-3.5" />
              Hall of Achievements
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F8FAFC]">
              Guild Medallions &amp; Honors
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Complete quests, sharpen your SQL craft, and forge every medallion in Aethelgard.
            </p>
          </div>

          <div className="flex flex-col gap-2 min-w-[230px] rounded-lg border border-slate-700/70 bg-[#0A0F1C]/80 p-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-300">Collection Progress</span>
              <span className="font-mono text-[#F5C451]">
                {data.unlockedCount} / {data.totalCount}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800 border border-slate-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#E8B949] via-[#FDE68A] to-[#34D399] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
              <span>{progressPct}% Complete</span>
              <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                <Sparkles className="h-3 w-3" />+{totalEarnedXp} QXP Earned
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* RPG Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const count =
            cat === 'all'
              ? data.achievements.length
              : data.achievements.filter((a) => a.category === cat).length;
          const isActive = category === cat;

          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`inline-flex items-center gap-2 rounded-lg border-2 px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                isActive
                  ? 'border-[#E8B949] bg-[#E8B949]/15 text-[#FDE68A] shadow-[0_0_16px_rgba(232,185,73,0.18)]'
                  : 'border-slate-800 bg-[#111829] text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              <span>{CATEGORY_THEMES[cat]?.label ?? 'All Badges'}</span>
              <span className="rounded bg-[#090D16] px-1.5 py-0.5 text-[10px] text-slate-300">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Boot.dev-style RPG Medallion Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((ach) => {
          const theme = CATEGORY_THEMES[ach.category] ?? CATEGORY_THEMES.investigation;

          return (
            <div
              key={ach.id}
              className={`group relative overflow-hidden rounded-xl border-2 p-5 flex flex-col items-center text-center justify-between gap-4 transition-all duration-200 ${
                ach.unlocked
                  ? `bg-gradient-to-b from-[#162038] to-[#0E1526] ${theme.badgeBorder} shadow-[0_8px_24px_rgba(0,0,0,0.4)] hover:-translate-y-0.5`
                  : 'border-slate-800/90 bg-[#0D1322]/75 opacity-75'
              }`}
            >
              {/* Top Bar: Category & Status */}
              <div className="flex w-full items-center justify-between font-mono text-[10px] font-bold uppercase tracking-widest">
                <span className={ach.unlocked ? theme.accentText : 'text-slate-500'}>
                  {theme.label}
                </span>
                {ach.unlocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-300 border border-emerald-500/30">
                    <CheckCircle2 className="h-3 w-3" />
                    Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <Lock className="h-3 w-3" />
                    Locked
                  </span>
                )}
              </div>

              {/* 3D Metallic RPG Coin */}
              <div className="my-1">
                <RpgMedallion category={ach.category} unlocked={ach.unlocked} idSuffix={ach.id} />
              </div>

              {/* Title & Description */}
              <div className="space-y-1.5">
                <h2
                  className={`text-base font-bold ${
                    ach.unlocked ? 'text-slate-100' : 'text-slate-400'
                  }`}
                >
                  {ach.title}
                </h2>
                <p className="text-xs leading-relaxed text-slate-400">{ach.description}</p>
              </div>

              {/* Bottom RPG XP Gem Footer */}
              <div className="mt-1 flex w-full items-center justify-between border-t border-slate-800/90 pt-3 font-mono text-[11px]">
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${
                    ach.unlocked
                      ? theme.gemBg
                      : 'border-slate-800 bg-slate-900/80 text-slate-500'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />+{ach.xpBonus} QXP
                </span>
                <span className="text-slate-500">
                  {ach.unlockedAt ? new Date(ach.unlockedAt).toLocaleDateString() : 'Not yet earned'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
