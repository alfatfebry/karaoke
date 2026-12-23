'use client';

import { FormEvent, useState } from 'react';
import { Loader2, Mic2, Search } from 'lucide-react';
import type { Song } from '@/types/song';
import { KaraokePlayer } from '@/components/player/KaraokePlayer';

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [songs, setSongs] = useState<Song[]>([]);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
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

  return (
    <main className='min-h-screen bg-zinc-950 text-zinc-100'>
      <header className='border-b border-zinc-800 bg-zinc-900/60'>
        <div className='mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex items-center gap-2.5'>
            <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-zinc-950'>
              <Mic2 className='h-5 w-5' />
            </div>
            <div>
              <h1 className='text-lg font-bold tracking-tight'>KaraokeGo</h1>
              <p className='text-xs text-zinc-400'>
                Cari lagu, putar video, ikuti lirik sinkron
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSearch}
            className='flex w-full max-w-xl items-center gap-2'
          >
            <div className='relative flex-1'>
              <Search className='pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400' />
              <input
                type='text'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Cari judul lagu atau penyanyi...'
                className='w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2.5 pr-4 pl-10 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none'
              />
            </div>
            <button
              type='submit'
              disabled={isSearching}
              className='inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:opacity-60'
            >
              {isSearching ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                'Cari'
              )}
            </button>
          </form>
        </div>
      </header>

      <div className='mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-12'>
        <section className='lg:col-span-8'>
          <KaraokePlayer
            key={selectedSong?.id ?? 'empty'}
            song={selectedSong}
          />
        </section>

        <aside className='space-y-3 lg:col-span-4'>
          <div className='flex items-center justify-between'>
            <h2 className='text-sm font-semibold text-zinc-300'>
              Hasil Pencarian
            </h2>
            <span className='text-xs text-zinc-500'>{songs.length} lagu</span>
          </div>

          {errorMessage && (
            <div className='rounded-xl border border-red-900/70 bg-red-950/40 p-3 text-xs text-red-300'>
              {errorMessage}
            </div>
          )}

          {songs.length === 0 && !isSearching && !errorMessage && (
            <div className='rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 text-center text-xs text-zinc-400'>
              Belum ada hasil. Coba cari lagu favorit Anda di atas.
            </div>
          )}

          <div className='max-h-[680px] space-y-2.5 overflow-y-auto pr-1'>
            {songs.map((song) => {
              const isSelected = selectedSong?.id === song.id;
              return (
                <button
                  key={song.id}
                  type='button'
                  onClick={() => setSelectedSong(song)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                    isSelected
                      ? 'border-amber-500/70 bg-amber-500/10'
                      : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 hover:bg-zinc-900'
                  }`}
                >
                  {song.thumbnail ? (
                    <img
                      src={song.thumbnail}
                      alt={song.title}
                      className='h-14 w-24 shrink-0 rounded-lg object-cover bg-zinc-800'
                    />
                  ) : (
                    <div className='flex h-14 w-24 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-xs text-zinc-500'>
                      No Img
                    </div>
                  )}
                  <div className='min-w-0 flex-1'>
                    <p className='line-clamp-2 text-sm font-medium text-zinc-100'>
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
