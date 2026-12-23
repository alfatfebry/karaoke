import type { LyricLine } from "@/types/song"

interface LrcLibItem {
  id: number;
  trackName: string;
  artistName: string;
  syncedLyrics: string | null;
  plainLyrics: string | null;
}

export function cleanYouTubeTitle(rawTitle: string): string {
  return rawTitle
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(
      /\b(karaoke|instrumental|lyrics|lirik|official|video|audio|hd|4k|version|ver|minus one|no vocal|tanpa vokal|cover)\b/gi,
      " "
    )
    .replace(/[|•–—-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseLrc(lrcText: string): LyricLine[] {
  const lines = lrcText.split(/\r?\n/);
  const result: LyricLine[] = [];
  const timeTagRegex = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;

  for (const line of lines) {
    const matches = [...line.matchAll(timeTagRegex)];
    if (matches.length === 0) continue;

    const text = line.replace(timeTagRegex, "").trim();
    if (!text) continue;

    for (const match of matches) {
      const minutes = Number(match[1]);
      const seconds = Number(match[2]);
      const fractionRaw = match[3] ?? "0";
      const fraction =
        fractionRaw.length === 3
          ? Number(fractionRaw) / 1000
          : Number(fractionRaw) / 100;

      const time = minutes * 60 + seconds + fraction;
      result.push({ time, text });
    }
  }

  return result.sort((a, b) => a.time - b.time);
}

export async function fetchSyncedLyrics(rawTitle: string): Promise<{
  lyrics: LyricLine[];
  plainLyrics: string | null;
  matchedTrack: string | null;
}> {
  const cleaned = cleanYouTubeTitle(rawTitle);
  if (!cleaned) {
    return { lyrics: [], plainLyrics: null, matchedTrack: null };
  }

  const url = `https://lrclib.net/api/search?q=${encodeURIComponent(cleaned)}`;
  const response = await fetch(url, {
    headers: {
      "User-Agent": "KaraokePortfolioApp/1.0",
    },
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`LRCLIB error (${response.status})`);
  }

  const items = (await response.json()) as LrcLibItem[];
  if (!Array.isArray(items) || items.length === 0) {
    return { lyrics: [], plainLyrics: null, matchedTrack: null };
  }

  const withSynced = items.find(
    (item) => typeof item.syncedLyrics === "string" && item.syncedLyrics.trim().length > 0
  );

  if (withSynced && withSynced.syncedLyrics) {
    return {
      lyrics: parseLrc(withSynced.syncedLyrics),
      plainLyrics: withSynced.plainLyrics,
      matchedTrack: `${withSynced.artistName} - ${withSynced.trackName}`,
    };
  }

  const first = items[0];
  return {
    lyrics: [],
    plainLyrics: first.plainLyrics ?? null,
    matchedTrack: `${first.artistName} - ${first.trackName}`,
  };
}