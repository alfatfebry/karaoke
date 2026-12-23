import { NextRequest, NextResponse } from "next/server";
import { fetchSyncedLyrics } from "@/lib/lyrics";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title")?.trim() ?? "";

  if (!title) {
    return NextResponse.json(
      { error: "Parameter 'title' wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const result = await fetchSyncedLyrics(title);
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mengambil lirik lagu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}