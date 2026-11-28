'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Castle,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  Feather,
  FileText,
  KeyRound,
  Lock,
  MessageSquare,
  Shield,
  ShieldCheck,
  Store,
} from 'lucide-react';
import type { ChapterDefinition, StoryEnding } from '@query/shared-types';
import { STORY_ENDINGS } from '@query/story-content';
import { apiRequest } from '../lib/api';
import { useAuth } from '../features/auth/AuthContext';
import { ErrorBanner, LoadingState } from '../components/UiPrimitives';

interface ChapterWithStatus extends ChapterDefinition {
  unlocked: boolean;
  completed: boolean;
  completedMissions: number;
  totalMissions: number;
}

interface MapNodeMeta {
  x: number; // percentage 0-100 on 1000x560 viewBox
  y: number;
  region: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CHAPTER_MAP_NODES: Record<number, MapNodeMeta> = {
  1: { x: 13.5, y: 74, region: 'Vault Keep', icon: Castle },
  2: { x: 24.5, y: 55, region: 'Midnight Gate', icon: KeyRound },
  3: { x: 37, y: 71, region: 'Lantern Harbor', icon: Store },
  4: { x: 50, y: 50, region: 'Gilded Crossing', icon: Coins },
  5: { x: 61, y: 69, region: 'Gloomwood', icon: Shield },
  6: { x: 70, y: 42, region: 'Scribe Spire', icon: Feather },
  7: { x: 80.5, y: 60, region: 'Old Scriptorium', icon: BookOpen },
  8: { x: 87, y: 27, region: 'Crown Citadel', icon: Crown },
};

// SVG path coordinates (in 1000x560 space) connecting chapters 1 -> 8
const TRAIL_SEGMENTS: Array<{ from: number; to: number; d: string }> = [
  { from: 1, to: 2, d: 'M 135 414 Q 175 350 245 308' },
  { from: 2, to: 3, d: 'M 245 308 Q 315 335 370 398' },
  { from: 3, to: 4, d: 'M 370 398 Q 435 350 500 280' },
  { from: 4, to: 5, d: 'M 500 280 Q 565 320 610 386' },
  { from: 5, to: 6, d: 'M 610 386 Q 665 320 700 235' },
  { from: 6, to: 7, d: 'M 700 235 Q 765 270 805 336' },
  { from: 7, to: 8, d: 'M 805 336 Q 855 250 870 151' },
];

export function StoryMapPage() {
  const { user, refreshUser } = useAuth();
  const [chapters, setChapters] = useState<ChapterWithStatus[]>([]);
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEnding, setSelectedEnding] = useState<StoryEnding | null>(null);
  const [savingEnding, setSavingEnding] = useState(false);

  useEffect(() => {
    apiRequest<{ chapters: ChapterWithStatus[] }>('/api/chapters')
      .then((res) => {
        setChapters(res.chapters);
        // Default to the latest unlocked incomplete chapter, or the first chapter
        const active =
          res.chapters.find((c) => c.unlocked && !c.completed) ??
          res.chapters.filter((c) => c.unlocked).at(-1) ??
          res.chapters[0];
        if (active) {
          setSelectedChapterId(active.id);
        }
        if (user?.storyEnding) {
          setSelectedEnding(STORY_ENDINGS.find((e) => e.id === user.storyEnding) ?? null);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load story map.'))
      .finally(() => setLoading(false));
  }, [user?.storyEnding]);

  const handleChooseEnding = async (endingId: StoryEnding['id']) => {
    setSavingEnding(true);
    try {
      const res = await apiRequest<{ ending: StoryEnding }>('/api/story/ending', {
        method: 'POST',
        body: { endingId },
      });
      setSelectedEnding(res.ending);
      await refreshUser();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save protocol decision.');
    } finally {
      setSavingEnding(false);
    }
  };

  if (loading) return <LoadingState label="Unfurling the Realm of Aethelgard map..." />;
  if (error) {
    return (
      <div className="mx-auto max-w-6xl p-6">
        <ErrorBanner message={error} />
      </div>
    );
  }

  const finalChapterDone = chapters.find((c) => c.id === 'ch-08')?.completed ?? false;
  const selectedChapter =
    chapters.find((c) => c.id === selectedChapterId) ?? chapters[0] ?? null;
  const clearedCount = chapters.filter((c) => c.completed).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-[#252D3A] pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#7895FF]">
            THE LOST DATABASE // REALM OF AETHELGARD
          </p>
          <h1 className="mt-1 text-2xl font-bold text-[#F1F3F8]">Investigation Map</h1>
          <p className="mt-1 text-xs text-[#929BAC]">
            Select a landmark on the realm map to inspect its case file. Clear each chapter to chart
            the path forward and claim +150 QXP.
          </p>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs text-[#929BAC]">
          <span className="inline-flex items-center gap-1.5 rounded border border-[#252D3A] bg-[#11151D] px-3 py-1.5">
            <Compass className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-[#F1F3F8] font-semibold">{clearedCount}</span> / {chapters.length}{' '}
            Regions Cleared
          </span>
        </div>
      </div>

      {/* Fantasy Cartography Map Canvas (Boot.dev RPG Overworld Style) */}
      <div className="relative overflow-hidden rounded-xl border-2 border-[#C89B3C]/55 bg-[#091322] shadow-[0_14px_40px_rgba(0,0,0,0.6)]">
        {/* Ornate inner border frame */}
        <div className="pointer-events-none absolute inset-2 z-20 rounded-lg border border-[#E8B949]/25" />
        {/* Metallic corner rivets */}
        <span className="pointer-events-none absolute left-3.5 top-3.5 z-20 h-2.5 w-2.5 rounded-full bg-[#E8B949]/80 shadow" />
        <span className="pointer-events-none absolute right-3.5 top-3.5 z-20 h-2.5 w-2.5 rounded-full bg-[#E8B949]/80 shadow" />
        <span className="pointer-events-none absolute bottom-3.5 left-3.5 z-20 h-2.5 w-2.5 rounded-full bg-[#E8B949]/80 shadow" />
        <span className="pointer-events-none absolute bottom-3.5 right-3.5 z-20 h-2.5 w-2.5 rounded-full bg-[#E8B949]/80 shadow" />

        {/* Map Viewport (16:9-ish aspect ratio, horizontally scrollable on tiny screens) */}
        <div className="overflow-x-auto">
          <div className="relative min-w-[780px] aspect-[1000/560] w-full select-none">
            {/* Illustrated SVG Fantasy Continent */}
            <svg
              viewBox="0 0 1000 560"
              className="absolute inset-0 h-full w-full"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              <defs>
                {/* Deep RPG ocean radial gradient */}
                <radialGradient id="oceanGrad" cx="50%" cy="50%" r="72%">
                  <stop offset="0%" stopColor="#122642" />
                  <stop offset="60%" stopColor="#0C192E" />
                  <stop offset="100%" stopColor="#070E1A" />
                </radialGradient>

                {/* Lush dark-fantasy landmass gradient */}
                <linearGradient id="landGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2A3A2E" />
                  <stop offset="48%" stopColor="#243129" />
                  <stop offset="100%" stopColor="#2C2722" />
                </linearGradient>

                {/* Subtle coastal glow */}
                <filter id="landShadow" x="-10%" y="-10%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor="#38BDF8" floodOpacity="0.22" />
                </filter>

                {/* Vignette overlay */}
                <radialGradient id="vignette" cx="50%" cy="50%" r="68%">
                  <stop offset="62%" stopColor="#000000" stopOpacity="0" />
                  <stop offset="100%" stopColor="#040811" stopOpacity="0.6" />
                </radialGradient>
              </defs>

              {/* Ocean background */}
              <rect width="1000" height="560" fill="url(#oceanGrad)" />

              {/* Cartographic rhumb / latitude-longitude grid lines */}
              <g stroke="#7895FF" strokeOpacity="0.06" strokeWidth="1">
                <line x1="0" y1="140" x2="1000" y2="140" />
                <line x1="0" y1="280" x2="1000" y2="280" />
                <line x1="0" y1="420" x2="1000" y2="420" />
                <line x1="200" y1="0" x2="200" y2="560" />
                <line x1="400" y1="0" x2="400" y2="560" />
                <line x1="600" y1="0" x2="600" y2="560" />
                <line x1="800" y1="0" x2="800" y2="560" />
                {/* Diagonal compass rhumb lines from compass rose */}
                <line x1="95" y1="105" x2="1000" y2="380" strokeDasharray="3 6" />
                <line x1="95" y1="105" x2="520" y2="560" strokeDasharray="3 6" />
                <line x1="95" y1="105" x2="1000" y2="105" strokeDasharray="3 6" />
              </g>

              {/* Outer coastal water ripple contours */}
              <path
                d="M 55 425 C 45 350, 95 270, 165 245 C 215 225, 255 170, 340 165 C 425 160, 470 195, 545 180 C 625 165, 675 110, 775 95 C 865 80, 945 120, 955 215 C 965 305, 920 390, 860 435 C 795 485, 705 465, 635 475 C 555 485, 485 435, 410 465 C 335 495, 255 460, 180 480 C 110 498, 65 475, 55 425 Z"
                fill="none"
                stroke="#7895FF"
                strokeOpacity="0.12"
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />

              {/* Main Fantasy Continent Landmass */}
              <path
                d="M 75 415 C 68 355, 115 290, 175 262 C 225 238, 265 188, 345 185 C 420 182, 468 212, 545 198 C 620 184, 672 128, 768 112 C 852 98, 925 135, 935 218 C 944 298, 902 378, 848 418 C 788 462, 705 445, 638 455 C 562 465, 490 415, 418 442 C 348 468, 268 438, 192 458 C 125 475, 82 455, 75 415 Z"
                fill="url(#landGrad)"
                stroke="#8B7355"
                strokeOpacity="0.55"
                strokeWidth="2"
                filter="url(#landShadow)"
              />

              {/* Secondary Island (Isle of Echoes) */}
              <path
                d="M 118 205 C 128 180, 172 172, 195 192 C 210 205, 190 228, 155 230 C 128 232, 110 220, 118 205 Z"
                fill="url(#landGrad)"
                stroke="#8B7355"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />

              {/* Winding River Aurelia */}
              <path
                d="M 815 160 C 765 210, 690 200, 640 250 C 590 300, 520 265, 470 315 C 420 365, 360 365, 325 440"
                fill="none"
                stroke="#3B5B92"
                strokeOpacity="0.55"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <path
                d="M 815 160 C 765 210, 690 200, 640 250 C 590 300, 520 265, 470 315 C 420 365, 360 365, 325 440"
                fill="none"
                stroke="#7895FF"
                strokeOpacity="0.25"
                strokeWidth="1.5"
                strokeLinecap="round"
              />

              {/* Mountain Range: Ironspire Peaks (North & Northeast) */}
              <g fill="#2C2824" stroke="#9C8568" strokeOpacity="0.45" strokeWidth="1.2">
                {/* Northern Ridge */}
                <polygon points="355,215 375,180 395,215" />
                <polygon points="382,222 405,175 428,222" />
                <polygon points="415,218 432,188 450,218" />
                {/* Crown Summit Peaks */}
                <polygon points="735,168 758,125 781,168" />
                <polygon points="768,162 795,112 822,162" />
                <polygon points="808,168 830,130 852,168" />
                <polygon points="880,215 900,178 920,215" />
                {/* Western Foothills */}
                <polygon points="180,315 196,288 212,315" />
                <polygon points="202,322 218,296 234,322" />
              </g>

              {/* Forest Clusters: Gloomwood & Silverleaf */}
              <g fill="#1B2B24" stroke="#4D7C68" strokeOpacity="0.4" strokeWidth="1">
                {/* Gloomwood (around Ch 5) */}
                {[
                  [540, 355],
                  [558, 345],
                  [572, 362],
                  [588, 348],
                  [638, 355],
                  [652, 372],
                  [665, 358],
                  [565, 412],
                  [582, 422],
                ].map(([cx, cy], idx) => (
                  <g key={`tree-a-${idx}`} transform={`translate(${cx},${cy})`}>
                    <polygon points="0,-12 -7,4 7,4" />
                    <polygon points="0,-6 -9,8 9,8" />
                  </g>
                ))}
                {/* Silverleaf Glade (near Ch 2/4) */}
                {[
                  [285, 240],
                  [302, 232],
                  [318, 245],
                  [334, 236],
                  [450, 238],
                  [466, 248],
                ].map(([cx, cy], idx) => (
                  <g key={`tree-b-${idx}`} transform={`translate(${cx},${cy})`}>
                    <polygon points="0,-10 -6,4 6,4" />
                  </g>
                ))}
              </g>

              {/* Cartographic Map Labels (Seas & Regions) */}
              <g
                fontFamily="Georgia, serif"
                fontStyle="italic"
                fill="#929BAC"
                fillOpacity="0.45"
                letterSpacing="3"
              >
                <text x="140" y="520" fontSize="13">
                  SEA OF QUERIES
                </text>
                <text x="485" y="135" fontSize="12">
                  NORTHERN REACHES
                </text>
                <text x="695" y="518" fontSize="12">
                  OBSIDIAN STRAIT
                </text>
                <text x="530" y="438" fontSize="10" fill="#A89578" fillOpacity="0.5">
                  GLOOMWOOD
                </text>
                <text x="720" y="102" fontSize="10" fill="#A89578" fillOpacity="0.55">
                  IRONSPIRE PEAKS
                </text>
              </g>

              {/* Ornate Compass Rose (Top-Left) */}
              <g transform="translate(88, 92)" opacity="0.75">
                <circle cx="0" cy="0" r="34" fill="none" stroke="#D4AF37" strokeOpacity="0.35" strokeWidth="1" />
                <circle cx="0" cy="0" r="28" fill="none" stroke="#D4AF37" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="2 3" />
                {/* Main 4 points */}
                <polygon points="0,-30 5,-5 0,0 -5,-5" fill="#D4AF37" fillOpacity="0.8" />
                <polygon points="0,30 5,5 0,0 -5,5" fill="#8B7355" fillOpacity="0.55" />
                <polygon points="30,0 5,-5 0,0 5,5" fill="#8B7355" fillOpacity="0.55" />
                <polygon points="-30,0 -5,-5 0,0 -5,5" fill="#8B7355" fillOpacity="0.55" />
                <circle cx="0" cy="0" r="3.5" fill="#0E1117" stroke="#D4AF37" strokeWidth="1.2" />
                <text x="0" y="-38" textAnchor="middle" fontSize="10" fontFamily="Georgia, serif" fill="#D4AF37">
                  N
                </text>
                <text x="0" y="46" textAnchor="middle" fontSize="9" fontFamily="Georgia, serif" fill="#929BAC">
                  S
                </text>
                <text x="41" y="3" textAnchor="middle" fontSize="9" fontFamily="Georgia, serif" fill="#929BAC">
                  E
                </text>
                <text x="-41" y="3" textAnchor="middle" fontSize="9" fontFamily="Georgia, serif" fill="#929BAC">
                  W
                </text>
              </g>

              {/* Winding Journey Trail connecting Chapters 1 -> 8 */}
              {TRAIL_SEGMENTS.map((seg) => {
                const fromCh = chapters.find((c) => c.number === seg.from);
                const toCh = chapters.find((c) => c.number === seg.to);
                const isCleared = Boolean(fromCh?.completed);
                const isUnlocked = Boolean(toCh?.unlocked);

                return (
                  <g key={`${seg.from}-${seg.to}`}>
                    {/* Glow underlay for cleared/unlocked paths */}
                    {(isCleared || isUnlocked) && (
                      <path
                        d={seg.d}
                        fill="none"
                        stroke={isCleared ? '#34D399' : '#7895FF'}
                        strokeOpacity="0.22"
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                    )}
                    <path
                      d={seg.d}
                      fill="none"
                      stroke={isCleared ? '#34D399' : isUnlocked ? '#7895FF' : '#8B7355'}
                      strokeOpacity={isCleared ? 0.85 : isUnlocked ? 0.75 : 0.35}
                      strokeWidth={isCleared ? 2.5 : 2}
                      strokeDasharray={isCleared ? undefined : '6 6'}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

              {/* Vignette */}
              <rect width="1000" height="560" fill="url(#vignette)" />
            </svg>

            {/* Interactive Chapter Landmarks overlaid on the map */}
            {chapters.map((ch) => {
              const meta = CHAPTER_MAP_NODES[ch.number] ?? {
                x: 50,
                y: 50,
                region: `Region ${ch.number}`,
                icon: Compass,
              };
              const Icon = meta.icon;
              const isSelected = selectedChapter?.id === ch.id;
              const isCurrent = ch.unlocked && !ch.completed;

              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChapterId(ch.id)}
                  style={{ left: `${meta.x}%`, top: `${meta.y}%` }}
                  className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none cursor-pointer"
                  aria-label={`Chapter ${ch.number}: ${ch.title}`}
                >
                  {/* Pulsing ring for current active chapter */}
                  {isCurrent && (
                    <span className="pointer-events-none absolute -top-1.5 h-13 w-13 rounded-full bg-[#7895FF]/25 animate-ping" />
                  )}

                  {/* Landmark Emblem Node */}
                  <div
                    className={`relative flex h-11 w-11 items-center justify-center rounded-full border-2 shadow-lg transition-all duration-200 ${
                      isSelected
                        ? 'scale-115 ring-4 ring-amber-400/30'
                        : 'group-hover:scale-110'
                    } ${
                      ch.completed
                        ? 'border-emerald-400 bg-[#0F241D] text-emerald-300 shadow-emerald-500/20'
                        : ch.unlocked
                          ? 'border-[#7895FF] bg-[#141D33] text-[#9BB2FF] shadow-[#7895FF]/30'
                          : 'border-[#4A4338] bg-[#161513]/90 text-[#6F6A61]'
                    }`}
                  >
                    {ch.unlocked ? (
                      <Icon className="h-5 w-5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}

                    {/* Small chapter Roman/number badge */}
                    <span
                      className={`absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-mono font-bold ${
                        ch.completed
                          ? 'border-emerald-400 bg-emerald-950 text-emerald-300'
                          : ch.unlocked
                            ? 'border-[#7895FF] bg-[#090B10] text-[#7895FF]'
                            : 'border-[#4A4338] bg-[#0E1117] text-[#929BAC]'
                      }`}
                    >
                      {ch.number}
                    </span>
                  </div>

                  {/* Fantasy Map Banner Label */}
                  <div
                    className={`mt-1.5 rounded border px-2 py-0.5 text-center backdrop-blur-sm transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'border-amber-400/70 bg-[#1B1710]/95 text-amber-100'
                        : ch.completed
                          ? 'border-emerald-500/40 bg-[#0E1614]/90 text-emerald-200'
                          : ch.unlocked
                            ? 'border-[#7895FF]/50 bg-[#111522]/90 text-[#F1F3F8]'
                            : 'border-[#2E2A24] bg-[#101216]/80 text-[#929BAC]/80'
                    }`}
                  >
                    <div className="text-[11px] font-semibold leading-tight">{ch.title}</div>
                  </div>
                </button>
              );
            })}

            {/* Map Legend (Bottom-Left) */}
            <div className="pointer-events-none absolute bottom-4 left-5 z-20 flex items-center gap-4 rounded border border-[#3A3327] bg-[#0D1017]/85 px-3 py-1.5 font-mono text-[10px] text-[#929BAC] backdrop-blur-sm">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Cleared
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#7895FF]" />
                Active
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#5C5447]" />
                Uncharted
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Landmark Quest Dossier Panel (Boot.dev RPG Style) */}
      {selectedChapter && (
        <div
          className={`rounded-xl border-2 p-6 transition-colors shadow-[0_10px_28px_rgba(0,0,0,0.4)] ${
            selectedChapter.unlocked
              ? 'border-[#C89B3C]/50 bg-gradient-to-br from-[#141D33] to-[#0D1424]'
              : 'border-slate-800 bg-[#0D1322]/80'
          }`}
        >
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs font-semibold text-[#7895FF]">
                  CHAPTER 0{selectedChapter.number}
                </span>
                <span className="text-[#252D3A]">•</span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-amber-400/90">
                  {CHAPTER_MAP_NODES[selectedChapter.number]?.region ?? 'Aethelgard'}
                </span>
                <span className="text-[#252D3A]">•</span>
                {selectedChapter.completed ? (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Cleared
                  </span>
                ) : selectedChapter.unlocked ? (
                  <span className="font-mono text-[11px] uppercase text-[#7895FF]">
                    {selectedChapter.completedMissions}/{selectedChapter.totalMissions} Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase text-[#929BAC]">
                    <Lock className="h-3.5 w-3.5" />
                    Locked
                  </span>
                )}
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#F1F3F8]">{selectedChapter.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#929BAC]">
                  {selectedChapter.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {selectedChapter.sqlConcepts.map((concept) => (
                  <span
                    key={concept}
                    className="rounded border border-[#252D3A] bg-[#11151D] px-2.5 py-0.5 font-mono text-[11px] text-[#929BAC]"
                  >
                    {concept}
                  </span>
                ))}
              </div>

              {selectedChapter.completed && (
                <div className="inline-block rounded border border-emerald-500/25 bg-emerald-500/5 px-3 py-1.5 text-xs">
                  <span className="font-mono text-emerald-400">
                    EVIDENCE LOGGED: {selectedChapter.evidenceUnlocked.code} —{' '}
                    {selectedChapter.evidenceUnlocked.title}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col items-start gap-3 border-t border-[#252D3A] pt-4 lg:items-end lg:border-t-0 lg:pt-0 shrink-0">
              <span className="font-mono text-xs text-[#929BAC]">
                Clearance Bonus:{' '}
                <span className="text-amber-300 font-semibold">
                  +{selectedChapter.completionBonusXp} QXP
                </span>
              </span>

              {selectedChapter.unlocked ? (
                <div className="flex items-center gap-2.5">
                  <Link
                    href={`/chapters/${selectedChapter.id}/dialogue`}
                    className="inline-flex items-center gap-1.5 rounded border border-[#252D3A] bg-[#11151D] px-4 py-2 text-xs font-medium text-[#929BAC] hover:border-[#7895FF]/40 hover:text-[#F1F3F8] transition-colors"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Briefing
                  </Link>
                  <Link
                    href={`/chapters/${selectedChapter.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#FDE68A]/60 bg-gradient-to-b from-[#F5C451] to-[#D49A2A] px-4 py-2 text-xs font-extrabold text-[#0B101E] shadow-[0_4px_14px_rgba(232,185,73,0.3)] hover:from-[#FDE68A] hover:to-[#E8B949] transition-all"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Missions
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded border border-[#252D3A] bg-[#0D1017] px-3 py-2 font-mono text-xs text-[#929BAC]">
                  <Lock className="h-3.5 w-3.5" />
                  Complete Chapter 0{selectedChapter.number - 1} to unlock
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Story Conclusion Protocol Selector (Unlocked after Chapter 08) */}
      {finalChapterDone && (
        <div className="rounded border border-[#9B83FF]/50 bg-[#151B26] p-6 space-y-5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#9B83FF]">
            <ShieldCheck className="h-4 w-4" />
            ARCHIVE RECOVERED // FINAL PROTOCOL DECISION
          </div>
          <p className="text-sm text-[#929BAC]">
            You have cracked the Sector-7 Shadow Mirror and assembled the indictment against
            Councilor Henrik Voss and Rowan Hale. Choose how Neoterra receives The Lost Database:
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            {STORY_ENDINGS.map((ending) => {
              const isChosen = selectedEnding?.id === ending.id;
              return (
                <button
                  key={ending.id}
                  type="button"
                  disabled={savingEnding}
                  onClick={() => handleChooseEnding(ending.id)}
                  className={`text-left rounded border p-4 space-y-2 transition-colors cursor-pointer ${
                    isChosen
                      ? 'border-[#7895FF] bg-[#7895FF]/10'
                      : 'border-[#252D3A] bg-[#11151D] hover:border-[#7895FF]/50'
                  }`}
                >
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#9B83FF]">
                    {ending.consequenceTag}
                  </div>
                  <div className="text-sm font-semibold text-[#F1F3F8]">{ending.title}</div>
                  <p className="text-xs text-[#929BAC] leading-relaxed">{ending.summary}</p>
                </button>
              );
            })}
          </div>

          {selectedEnding && (
            <div className="rounded border border-[#252D3A] bg-[#090B10] p-5 space-y-3">
              <div className="font-mono text-xs uppercase tracking-widest text-[#7895FF]">
                EPILOGUE // {selectedEnding.title}
              </div>
              {selectedEnding.epilogue.map((para, idx) => (
                <p key={idx} className="text-sm leading-relaxed text-[#F1F3F8]">
                  {para}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
