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
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  loadVideoById: (videoId: string) => void;
  destroy: () => void;
}

interface KaraokePlayerProps {
  song: Song | null;
}

export function KaraokePlayer({ song }: KaraokePlayerProps) {
  const hasSong = Boolean(song);

  const [currentTime, setCurrentTime] = useState(0);
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [plainLyrics, setPlainLyrics] = useState<string | null>(null);
  const [matchedTrack, setMatchedTrack] = useState<string | null>(null);
  const [isLoadingLyrics, setIsLoadingLyrics] = useState(false);

  const playerRef = useRef<YTPlayerInstance | null>(null);
  const { semitones, presets, setPitch, stepPitch, resetPitch } =
    usePitchControl(0);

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

  const handleSeek = (seconds: number) => {
    playerRef.current?.seekTo(seconds, true);
    setCurrentTime(seconds);
  };

  if (!song) {
    return (
      <div className='relative flex min-h-[460px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-emerald-500/10 via-zinc-900/70 to-zinc-950 p-8 text-center backdrop-blur-2xl'>
        <div className='mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/15 ring-1 ring-emerald-400/30'>
          <Music2 className='h-8 w-8 text-emerald-400' />
        </div>
        <h2 className='text-xl font-bold tracking-tight text-white'>
          Siap bernyanyi seperti di studio?
        </h2>
        <p className='mt-2 max-w-md text-sm leading-relaxed text-zinc-400'>
          Pilih salah satu lagu di samping atau gunakan tombol pencarian cepat
          di atas untuk memuat video dan lirik sinkron.
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='overflow-hidden rounded-3xl border border-white/10 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.65)]'>
        <div className='aspect-video w-full'>
          <div id='yt-karaoke-player' className='h-full w-full' />
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-white/[0.04] px-5 py-4 backdrop-blur-2xl'>
        <div className='flex min-w-0 items-center gap-3.5'>
          {song.thumbnail && (
            <img
              src={song.thumbnail}
              alt={song.title}
              className='h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-white/15'
            />
          )}
          <div className='min-w-0'>
            <h2 className='truncate text-base font-bold text-white'>
              {song.title}
            </h2>
            <p className='truncate text-xs text-zinc-400'>
              {song.channelTitle}
            </p>
          </div>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          {presets.map((preset) => (
            <button
              key={preset.label}
              type='button'
              onClick={() => setPitch(preset.semitones)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                semitones === preset.semitones
                  ? 'bg-emerald-400 text-zinc-950 shadow-[0_0_20px_rgba(52,211,153,0.4)]'
                  : 'bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12] hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          ))}

          <div className='flex items-center gap-1 rounded-full border border-white/10 bg-black/40 px-2.5 py-1'>
            <button
              type='button'
              onClick={() => stepPitch(-1)}
              aria-label='Turunkan nada'
              className='rounded-full p-1 text-zinc-300 transition hover:bg-white/10 hover:text-white'
            >
              <Minus className='h-3.5 w-3.5' />
            </button>
            <span className='min-w-12 text-center font-mono text-xs font-bold text-emerald-300'>
              {semitones > 0 ? `+${semitones}` : semitones} st
            </span>
            <button
              type='button'
              onClick={() => stepPitch(1)}
              aria-label='Naikkan nada'
              className='rounded-full p-1 text-zinc-300 transition hover:bg-white/10 hover:text-white'
            >
              <Plus className='h-3.5 w-3.5' />
            </button>
            <button
              type='button'
              onClick={resetPitch}
              aria-label='Reset nada'
              className='rounded-full p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white'
            >
              <RotateCcw className='h-3.5 w-3.5' />
            </button>
          </div>
        </div>
      </div>

      <LyricsDisplay
        lyrics={hasSong ? lyrics : []}
        plainLyrics={hasSong ? plainLyrics : null}
        matchedTrack={hasSong ? matchedTrack : null}
        currentTime={hasSong ? currentTime : 0}
        isLoading={hasSong && isLoadingLyrics}
        onSeek={handleSeek}
      />
    </div>
  );
}
