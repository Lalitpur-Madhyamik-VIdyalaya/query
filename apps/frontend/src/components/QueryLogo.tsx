import React from 'react';

interface QueryLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export function QueryLogo({ size = 'md', showTagline = false }: QueryLogoProps) {
  const iconSize = size === 'sm' ? 'h-6 w-6 text-[11px]' : size === 'lg' ? 'h-10 w-10 text-sm' : 'h-7 w-7 text-xs';
  const textSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-2xl' : 'text-base';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} flex items-center justify-center rounded border border-[#7895FF]/50 bg-[#11151D] font-mono font-bold text-[#7895FF] tracking-tighter`}
        aria-hidden="true"
      >
        &gt;_
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${textSize} font-mono font-bold tracking-[0.22em] text-[#F1F3F8]`}>
          QUERY
        </span>
        {showTagline && (
          <span className="mt-1 font-mono text-[10px] tracking-[0.14em] text-[#929BAC] uppercase">
            DATA BUREAU // 2042
          </span>
        )}
      </div>
    </div>
  );
}
