import React from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import type { MissionDifficulty } from '@query/shared-types';

export function DifficultyBadge({ difficulty }: { difficulty: MissionDifficulty }) {
  const styles: Record<MissionDifficulty, string> = {
    easy: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    medium: 'border-[#7895FF]/35 bg-[#7895FF]/10 text-[#7895FF]',
    hard: 'border-amber-500/35 bg-amber-500/10 text-amber-400',
    boss: 'border-[#9B83FF]/50 bg-[#9B83FF]/15 text-[#9B83FF]',
  };
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wider ${styles[difficulty]}`}
    >
      {difficulty === 'boss' ? 'BOSS CASE' : difficulty}
    </span>
  );
}

export function StatusBadge({
  status,
}: {
  status: 'locked' | 'available' | 'completed';
}) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
        Verified
      </span>
    );
  }
  if (status === 'available') {
    return (
      <span className="inline-flex items-center rounded border border-[#7895FF]/40 bg-[#7895FF]/10 px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#7895FF]">
        Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded border border-[#252D3A] bg-[#11151D] px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#929BAC]">
      Locked
    </span>
  );
}

export function LoadingState({ label = 'Loading DATA BUREAU records...' }: { label?: string }) {
  return (
    <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-[#929BAC]">
      <Loader2 className="h-5 w-5 animate-spin text-[#7895FF]" />
      <p className="font-mono text-xs tracking-wide uppercase">{label}</p>
    </div>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
      <span>{message}</span>
    </div>
  );
}
