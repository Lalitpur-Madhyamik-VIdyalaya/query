'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Radio, ShieldAlert } from 'lucide-react';
import { CHAPTERS, getCharacter } from '@query/story-content';

export function StoryDialoguePage() {
  const { chapterId } = useParams<{ chapterId: string }>();
  const router = useRouter();
  const chapter = CHAPTERS.find((c) => c.id === chapterId) ?? CHAPTERS[0];
  const [visibleCount, setVisibleCount] = useState(1);

  const lines = chapter.introDialogue;
  const allRevealed = visibleCount >= lines.length;
  const firstMissionId = chapter.missionIds[0];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <Link
          href={`/chapters/${chapter.id}`}
          className="inline-flex items-center gap-1.5 font-mono text-xs text-[#929BAC] hover:text-[#F1F3F8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Chapter 0{chapter.number} Overview
        </Link>
        <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
          <Radio className="h-3.5 w-3.5" />
          ENCRYPTED TRANSCRIPT
        </div>
      </div>

      {/* Chapter Banner */}
      <div className="rounded border border-[#252D3A] bg-[#151B26] p-5">
        <div className="font-mono text-xs uppercase tracking-widest text-[#7895FF]">
          CHAPTER 0{chapter.number} // {chapter.location}
        </div>
        <h1 className="mt-1 text-xl font-bold text-[#F1F3F8]">{chapter.title}</h1>
        <p className="mt-2 text-xs leading-relaxed text-[#929BAC]">{chapter.classifiedDossier}</p>
      </div>

      {/* Dialogue Stream */}
      <div className="space-y-4">
        {lines.slice(0, visibleCount).map((line) => {
          const speaker = getCharacter(line.speakerId);
          return (
            <div
              key={line.id}
              className="rounded border border-[#252D3A] bg-[#11151D] p-5 space-y-3 animate-fade-in"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252D3A] pb-2.5">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded border font-mono text-xs font-bold"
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
                      {speaker.role} • {speaker.clearance}
                    </div>
                  </div>
                </div>
                <div className="font-mono text-[11px] text-[#929BAC]">
                  {line.channel} // {line.timestamp}
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#F1F3F8]">“{line.text}”</p>

              {line.classifiedNote && (
                <div className="flex items-start gap-2 rounded border border-[#7895FF]/30 bg-[#7895FF]/5 px-3 py-2 font-mono text-[11px] text-[#7895FF]">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{line.classifiedNote}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={() => setVisibleCount(lines.length)}
          className="font-mono text-xs text-[#929BAC] hover:text-[#F1F3F8] cursor-pointer"
        >
          {!allRevealed ? 'Reveal Full Transcript' : ''}
        </button>

        {!allRevealed ? (
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 1)}
            className="inline-flex items-center gap-2 rounded bg-[#7895FF] px-5 py-2.5 text-xs font-semibold text-[#090B10] hover:bg-[#8DA5FF] cursor-pointer"
          >
            Next Transmission ({visibleCount}/{lines.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => router.push(`/missions/${firstMissionId}/briefing`)}
            className="inline-flex items-center gap-2 rounded bg-[#7895FF] px-5 py-2.5 text-xs font-semibold text-[#090B10] hover:bg-[#8DA5FF] cursor-pointer"
          >
            Proceed to Operation Briefing
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
