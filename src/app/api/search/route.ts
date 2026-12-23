import { NextRequest, NextResponse } from "next/server";
import { searchYoutubeSongs } from "@/lib/youtube";
import { error } from "console";

export async function GET(request: NextRequest){
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const rawLimit = Number(searchParams.get("limit") ?? "12");

  if(!query){
    return NextResponse.json(
      {error: "Searching parameter 'q' cannot empty"},
      { status: 404 }
    )
  }

  const maxResults = Number.isFinite(rawLimit)
  ? Math.min(Math.max(Math.floor(rawLimit), 1), 25)
  : 12;

  try {
    const songs = await searchYoutubeSongs(query, maxResults);
    return NextResponse.json({songs});
  } catch (error){
    const message = error instanceof Error ? error.message : "Failed searching song in youtube";

    return NextResponse.json({error: message}, {status: 505})
  }

}