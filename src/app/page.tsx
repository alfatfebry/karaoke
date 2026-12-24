'use client';

import { FormEvent, useState } from 'react';
import { Loader2, Mic2, Play, Search } from 'lucide-react';
import type { Song } from '@/types/song';
import { KaraokePlayer } from '@/components/player/KaraokePlayer';

const QUICK_SEARCHES = [
  'Sheila On 7 Karaoke',
  'Tulus Hati-Hati di Jalan',
  'Coldplay Fix You Karaoke',
  'Bruno Mars Karaoke',
];

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const runSearch = async (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;

    setIsSearching(true);
    setErrorMessage(null);

    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(trimmed)}&limit=12`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Gagal mencari lagu.');
      }

      const results: Song[] = Array.isArray(data.songs) ? data.songs : [];
      setSongs(results);
      if (results.length > 0 && !selectedSong) {
        setSelectedSong(results[0]);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat mencari.'
      );
      setSongs([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await runSearch(query);
  };

  return (
    <main className='relative min-h-screen bg-[#09090b] text-zinc-100'>
      {/* Ambient blurred backdrop ala JOOX / Spotify */}
      <div className='pointer-events-none fixed inset-0 -z-10 overflow-hidden'>
        {selectedSong?.thumbnail ? (
          <img
            src={selectedSong.thumbnail}
            alt=''
            aria-hidden='true'
            className='h-full w-full scale-125 object-cover opacity-25 blur-[120px] saturate-150 transition-all duration-700'
          />
        ) : (
          <div className='h-full w-full bg-[radial-gradient(circle_at_20%_15%,rgba(16,185,129,0.18),transparent_45%),radial-gradient(circle_at_85%_20%,rgba(245,158,11,0.12),transparent_40%)]' />
        )}
        <div className='absolute inset-0 bg-gradient-to-b from-black/50 via-[#09090b]/80 to-[#09090b]' />
      </div>

      <header className='sticky top-0 z-30 border-b border-white/10 bg-[#09090b]/75 backdrop-blur-xl'>
        <div className='mx-auto flex max-w-7xl flex-col gap-3.5 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-400 text-zinc-950 shadow-[0_0_24px_rgba(52,211,153,0.45)]'>
              <Mic2 className='h-5 w-5' />
            </div>
            <div>
              <h1 className='text-base font-extrabold tracking-tight text-white'>
                KaraokeGo
              </h1>
              <p className='text-[11px] text-zinc-400'>
                Synced Lyrics &amp; Pitch Studio
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSearch}
            className='flex w-full max-w-xl items-center gap-2'
          >
            <div className='relative flex-1'>
              <Search className='pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400' />
              <input
                type='text'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Cari lagu, artis, atau karaoke...'
                className='w-full rounded-full border border-white/10 bg-white/[0.06] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-zinc-500 transition focus:border-emerald-400/60 focus:bg-white/[0.1] focus:outline-none'
              />
            </div>
            <button
              type='submit'
              disabled={isSearching}
              className='inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-300 disabled:opacity-60'
            >
              {isSearching ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                'Cari'
              )}
            </button>
          </form>
        </div>

        <div className='mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 pb-3'>
          <span className='shrink-0 text-[11px] font-medium text-zinc-500'>
            Cepat:
          </span>
          {QUICK_SEARCHES.map((item) => (
            <button
              key={item}
              type='button'
              onClick={() => {
                setQuery(item);
                void runSearch(item);
              }}
              className='shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-300 transition hover:border-emerald-400/40 hover:bg-emerald-400/10 hover:text-emerald-200'
            >
              {item}
            </button>
          ))}
        </div>
      </header>

      <div className='mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-12'>
        <section className='lg:col-span-8'>
          <KaraokePlayer
            key={selectedSong?.id ?? 'empty'}
            song={selectedSong}
          />
        </section>

        <aside className='space-y-3 lg:col-span-4'>
          <div className='flex items-center justify-between px-1'>
            <h2 className='text-xs font-bold tracking-wider text-zinc-300 uppercase'>
              Antrean &amp; Hasil
            </h2>
            <span className='rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] text-zinc-400'>
              {songs.length} lagu
            </span>
          </div>

          {errorMessage && (
            <div className='rounded-2xl border border-red-500/30 bg-red-950/40 p-3.5 text-xs text-red-200'>
              {errorMessage}
            </div>
          )}

          {songs.length === 0 && !isSearching && !errorMessage && (
            <div className='rounded-3xl border border-white/10 bg-white/[0.03] p-6 text-center text-xs leading-relaxed text-zinc-400 backdrop-blur-xl'>
              Klik salah satu chip di atas atau ketik judul lagu untuk mengisi
              antrean karaoke.
            </div>
          )}

          <div className='custom-scroll max-h-[720px] space-y-2 overflow-y-auto pr-1'>
            {songs.map((song) => {
              const isSelected = selectedSong?.id === song.id;
              return (
                <button
                  key={song.id}
                  type='button'
                  onClick={() => setSelectedSong(song)}
                  className={`group flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
                    isSelected
                      ? 'border-emerald-400/40 bg-emerald-400/12 shadow-[0_0_24px_rgba(16,185,129,0.12)]'
                      : 'border-white/[0.06] bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.07]'
                  }`}
                >
                  <div className='relative h-14 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-900'>
                    {song.thumbnail ? (
                      <img
                        src={song.thumbnail}
                        alt={song.title}
                        className='h-full w-full object-cover transition duration-300 group-hover:scale-105'
                      />
                    ) : (
                      <div className='flex h-full w-full items-center justify-center text-[10px] text-zinc-500'>
                        No Cover
                      </div>
                    )}
                    <div
                      className={`absolute inset-0 flex items-center justify-center bg-black/45 transition ${
                        isSelected
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {isSelected ? (
                        <div className='flex h-4 items-end gap-0.5'>
                          <span className='eq-bar h-full w-1 rounded-full bg-emerald-400' />
                          <span className='eq-bar h-full w-1 rounded-full bg-emerald-400' />
                          <span className='eq-bar h-full w-1 rounded-full bg-emerald-400' />
                        </div>
                      ) : (
                        <Play className='h-4 w-4 fill-white text-white' />
                      )}
                    </div>
                  </div>

                  <div className='min-w-0 flex-1'>
                    <p
                      className={`line-clamp-2 text-sm font-semibold ${
                        isSelected ? 'text-emerald-300' : 'text-zinc-100'
                      }`}
                    >
                      {song.title}
                    </p>
                    <p className='mt-0.5 truncate text-xs text-zinc-400'>
                      {song.channelTitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </main>
  );
}
