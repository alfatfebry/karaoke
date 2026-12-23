'use client';

import { useEffect, useMemo, useRef } from 'react';
import type { LyricLine } from '@/types/song';

interface LyricsDisplayProps {
  lyrics: LyricLine[];
  plainLyrics: string | null;
  matchedTrack: string | null;
  currentTime: number;
  isLoading: boolean;
}

export function LyricsDisplay({
  lyrics,
  plainLyrics,
  matchedTrack,
  currentTime,
  isLoading,
}: LyricsDisplayProps) {
  const activeLineRef = useRef<HTMLParagraphElement | null>(null);

  const activeIndex = useMemo(() => {
    if (lyrics.length === 0) return -1;
    let idx = -1;
    for (let i = 0; i < lyrics.length; i++) {
      if (lyrics[i].time <= currentTime + 0.25) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }, [lyrics, currentTime]);

  useEffect(() => {
    activeLineRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }, [activeIndex]);

  if (isLoading) {
    return (
      <div className='flex h-72 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 text-sm text-zinc-400'>
        Memuat lirik tersinkronisasi...
      </div>
    );
  }

  if (lyrics.length === 0 && plainLyrics) {
    return (
      <div className='h-72 overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6'>
        {matchedTrack && (
          <p className='mb-3 text-xs font-medium text-zinc-400'>
            Sumber lirik: {matchedTrack}
          </p>
        )}
        <pre className='whitespace-pre-wrap font-sans text-sm leading-relaxed text-zinc-300'>
          {plainLyrics}
        </pre>
      </div>
    );
  }

  if (lyrics.length === 0) {
    return (
      <div className='flex h-72 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 text-center text-sm text-zinc-400'>
        Lirik sinkron belum ditemukan untuk lagu ini. Anda tetap bisa bernyanyi
        mengikuti video.
      </div>
    );
  }

  return (
    <div className='h-72 overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6'>
      {matchedTrack && (
        <p className='mb-4 text-xs text-zinc-400'>Lirik: {matchedTrack}</p>
      )}
      <div className='space-y-3'>
        {lyrics.map((line, index) => {
          const isActive = index === activeIndex;
          return (
            <p
              key={`${line.time}-${index}`}
              ref={isActive ? activeLineRef : null}
              className={`transition-all duration-200 ${
                isActive
                  ? 'scale-[1.02] text-xl font-bold text-amber-400'
                  : index < activeIndex
                    ? 'text-base text-zinc-500'
                    : 'text-base text-zinc-300'
              }`}
            >
              {line.text}
            </p>
          );
        })}
      </div>
    </div>
  );
}
