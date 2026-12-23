'use client';

import { useEffect, useRef, useState } from 'react';
import { Minus, Music2, Plus, RotateCcw } from 'lucide-react';
import type { LyricLine, Song } from '@/types/song';
import { usePitchControl } from '@/hooks/usePitchControl';
import { LyricsDisplay } from '@/components/player/LyricsDisplay';

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: {
          videoId: string;
          playerVars?: Record<string, number>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
          };
        }
      ) => YTPlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayerInstance {
  getCurrentTime: () => number;
  loadVideoById: (videoId: string) => void;
  destroy: () => void;
}

interface KaraokePlayerProps {
  song: Song | null;
}

export function KaraokePlayer({ song }: KaraokePlayerProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [plainLyrics, setPlainLyrics] = useState<string | null>(null);
  const [matchedTrack, setMatchedTrack] = useState<string | null>(null);
  const [isLoadingLyrics, setIsLoadingLyrics] = useState(false);

  const playerRef = useRef<YTPlayerInstance | null>(null);
  const { semitones, presets, setPitch, stepPitch, resetPitch } =
    usePitchControl(0);

  const hasSong = Boolean(song);

  useEffect(() => {
    if (!song) return;

    const currentSong = song;
    let cancelled = false;

    fetch(`/api/lyrics?title=${encodeURIComponent(currentSong.title)}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setLyrics(Array.isArray(data.lyrics) ? data.lyrics : []);
        setPlainLyrics(data.plainLyrics ?? null);
        setMatchedTrack(data.matchedTrack ?? null);
      })
      .catch(() => {
        if (cancelled) return;
        setLyrics([]);
        setPlainLyrics(null);
        setMatchedTrack(null);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingLyrics(false);
      });

    return () => {
      cancelled = true;
    };
  }, [song]);

  useEffect(() => {
    if (!song) return;

    const createPlayer = () => {
      if (!window.YT?.Player) return;

      playerRef.current?.destroy();
      playerRef.current = new window.YT.Player('yt-karaoke-player', {
        videoId: song.id,
        playerVars: {
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
        },
        events: {
          onReady: () => {
            setCurrentTime(0);
          },
        },
      });
    };

    if (window.YT?.Player) {
      createPlayer();
    } else {
      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(script);
      }
      window.onYouTubeIframeAPIReady = createPlayer;
    }

    const interval = window.setInterval(() => {
      if (playerRef.current?.getCurrentTime) {
        setCurrentTime(playerRef.current.getCurrentTime());
      }
    }, 250);

    return () => {
      window.clearInterval(interval);
    };
  }, [song]);

  if (!song) {
    return (
      <div className='flex min-h-105 flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-8 text-center'>
        <Music2 className='mb-3 h-10 w-10 text-zinc-500' />
        <h2 className='text-lg font-semibold text-zinc-200'>
          Pilih lagu karaoke untuk mulai bernyanyi
        </h2>
        <p className='mt-1 max-w-md text-sm text-zinc-400'>
          Cari judul lagu di kolom pencarian, lalu klik salah satu hasil untuk
          memuat video dan lirik sinkron.
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='overflow-hidden rounded-2xl border border-zinc-800 bg-black'>
        <div className='aspect-video w-full'>
          <div id='yt-karaoke-player' className='h-full w-full' />
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4'>
        <div className='min-w-0'>
          <h2 className='truncate text-base font-semibold text-zinc-100'>
            {song.title}
          </h2>
          <p className='truncate text-xs text-zinc-400'>{song.channelTitle}</p>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          {presets.map((preset) => (
            <button
              key={preset.label}
              type='button'
              onClick={() => setPitch(preset.semitones)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                semitones === preset.semitones
                  ? 'bg-amber-500 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              {preset.label}
            </button>
          ))}

          <div className='flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1'>
            <button
              type='button'
              onClick={() => stepPitch(-1)}
              aria-label='Turunkan nada'
              className='rounded p-1 text-zinc-300 hover:bg-zinc-800'
            >
              <Minus className='h-3.5 w-3.5' />
            </button>
            <span className='min-w-12 text-center text-xs font-semibold text-amber-400'>
              {semitones > 0 ? `+${semitones}` : semitones} st
            </span>
            <button
              type='button'
              onClick={() => stepPitch(1)}
              aria-label='Naikkan nada'
              className='rounded p-1 text-zinc-300 hover:bg-zinc-800'
            >
              <Plus className='h-3.5 w-3.5' />
            </button>
            <button
              type='button'
              onClick={resetPitch}
              aria-label='Reset nada'
              className='rounded p-1 text-zinc-400 hover:bg-zinc-800'
            >
              <RotateCcw className='h-3.5 w-3.5' />
            </button>
          </div>
        </div>
      </div>

      <LyricsDisplay
        lyrics={lyrics}
        plainLyrics={plainLyrics}
        matchedTrack={matchedTrack}
        currentTime={currentTime}
        isLoading={isLoadingLyrics}
      />
    </div>
  );
}
