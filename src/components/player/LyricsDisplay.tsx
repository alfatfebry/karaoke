'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Disc3, Sparkles } from 'lucide-react';
import type { LyricLine } from '@/types/song';

interface LyricsDisplayProps {
  lyrics: LyricLine[];
  plainLyrics: string | null;
  matchedTrack: string | null;
  currentTime: number;
  isLoading: boolean;
  onSeek?: (seconds: number) => void;
}

export function LyricsDisplay({
  lyrics,
  plainLyrics,
  matchedTrack,
  currentTime,
  isLoading,
  onSeek,
}: LyricsDisplayProps) {
  const activeLineRef = useRef<HTMLButtonElement | null>(null);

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
      <div className='relative flex h-80 flex-col items-center justify-center gap-3 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-2xl'>
        <Disc3 className='h-7 w-7 animate-spin text-emerald-400' />
        <p className='text-sm font-medium text-zinc-300'>
          Menyelaraskan lirik sinkron...
        </p>
      </div>
    );
  }

  if (lyrics.length === 0 && plainLyrics) {
    return (
      <div className='relative h-80 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-2xl'>
        <div className='flex items-center justify-between border-b border-white/10 px-6 py-3.5'>
          <span className='inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-emerald-300 uppercase'>
            <Sparkles className='h-3.5 w-3.5' />
            Lirik Teks
          </span>
          {matchedTrack && (
            <span className='truncate text-xs text-zinc-400'>
              {matchedTrack}
            </span>
          )}
        </div>
        <div className='custom-scroll h-[calc(100%-52px)] overflow-y-auto px-6 py-5'>
          <pre className='whitespace-pre-wrap font-sans text-sm leading-8 text-zinc-200'>
            {plainLyrics}
          </pre>
        </div>
      </div>
    );
  }

  if (lyrics.length === 0) {
    return (
      <div className='flex h-80 flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-center backdrop-blur-2xl'>
        <p className='text-sm font-medium text-zinc-200'>
          Lirik sinkron belum tersedia untuk lagu ini
        </p>
        <p className='mt-1 max-w-sm text-xs text-zinc-400'>
          Anda tetap bisa menyanyi mengikuti video atau memilih hasil lain
          dengan judul artis + lagu yang lebih spesifik.
        </p>
      </div>
    );
  }

  return (
    <div className='relative h-96 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-black/40 backdrop-blur-2xl'>
      <div className='relative z-10 flex items-center justify-between border-b border-white/10 px-6 py-3.5'>
        <div className='flex items-center gap-2'>
          <span className='h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]' />
          <span className='text-xs font-semibold tracking-wider text-zinc-200 uppercase'>
            Live Lyrics
          </span>
        </div>
        <div className='flex items-center gap-3'>
          {onSeek && (
            <span className='hidden text-[11px] text-zinc-400 sm:inline'>
              Klik baris untuk lompat
            </span>
          )}
          {matchedTrack && (
            <span className='max-w-[200px] truncate text-xs text-zinc-400'>
              {matchedTrack}
            </span>
          )}
        </div>
      </div>

      <div className='lyric-mask custom-scroll h-[calc(100%-52px)] overflow-y-auto px-6 py-20'>
        <div className='mx-auto flex max-w-2xl flex-col items-start gap-4'>
          {lyrics.map((line, index) => {
            const isActive = index === activeIndex;
            const distance =
              activeIndex === -1 ? index : Math.abs(index - activeIndex);
            const isPast = activeIndex !== -1 && index < activeIndex;

            return (
              <button
                key={`${line.time}-${index}`}
                ref={isActive ? activeLineRef : null}
                type='button'
                onClick={() => onSeek?.(line.time)}
                className={`group text-left transition-all duration-300 ${
                  isActive
                    ? 'origin-left scale-[1.03] text-2xl leading-snug font-extrabold text-white drop-shadow-[0_0_24px_rgba(52,211,153,0.35)] sm:text-3xl'
                    : isPast
                      ? 'text-lg font-medium text-zinc-500 hover:text-zinc-200'
                      : 'text-lg font-semibold text-zinc-300/80 hover:text-white'
                } ${distance >= 3 && !isActive ? 'opacity-55 blur-[0.5px]' : ''}`}
              >
                <span className='mr-3 inline-block align-middle font-mono text-[11px] text-emerald-400/0 transition group-hover:text-emerald-400/80'>
                  {formatTime(line.time)}
                </span>
                <span className='align-middle'>{line.text}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
