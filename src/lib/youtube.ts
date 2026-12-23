import type { Song } from "@/types/song";

interface YoutubeSearchItem {
  id?: {
    videoId?: string;
  };
  snippet?: {
    title?: string;
    channelTitle?: string;
    thumbnails?:{
      high?: {url?: string};
      medium?: {url?: string};
      default?: {url?: string};
    }
  }
}

interface YoutubeSearchResponse {
  items?: YoutubeSearchItem[];
}

export async function searchYoutubeSongs(
  query: string,
  maxResults = 12
): Promise<Song[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if(!apiKey){
    throw new Error("YOUTUBE_API_KEY not setup");
  }

  const trimmedQuery = query.trim();

  if(!trimmedQuery){
    return [];
  }

  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    videoEmbeddable: "true",
    maxResults: String(maxResults),
    q: `${trimmedQuery} karaoke instrumental`,
    key: apiKey,
  });

  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/search?${params.toString()}`,
    {
      next: {revalidate: 300},
    }
  )

  if(!response.ok){
    const errorText = await response.text();
    throw new Error(`YouTube API error (${response.status}): ${errorText}`);

  }
  
  const data = (await response.json()) as YoutubeSearchResponse;

  return (data.items ?? [])
    .map((item): Song | null => {
      const videoId = item.id?.videoId;
      const snippet = item.snippet;

      if (!videoId || !snippet?.title) {
        return null;
      }

      const thumbnail =
        snippet.thumbnails?.high?.url ||
        snippet.thumbnails?.medium?.url ||
        snippet.thumbnails?.default?.url ||
        "";

      return {
        id: videoId,
        title: decodeHtmlEntities(snippet.title),
        channelTitle: snippet.channelTitle ?? "Unknown Channel",
        thumbnail,
      };
    })
    .filter((song): song is Song => song !== null);
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}