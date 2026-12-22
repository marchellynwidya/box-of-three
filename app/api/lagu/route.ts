import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q');
  const id = req.nextUrl.searchParams.get('id');
  const url = id
    ? `https://itunes.apple.com/lookup?country=id&id=${encodeURIComponent(id)}`
    : `https://itunes.apple.com/search?country=id&media=music&entity=song&limit=8&term=${encodeURIComponent(q ?? '')}`;
  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error();
    const data = await res.json();
    const songs = data.results
      .filter((r: any) => r.previewUrl)
      .map((r: any) => ({ id: r.trackId, title: r.trackName, artist: r.artistName, preview: r.previewUrl, link: r.trackViewUrl }));
    return NextResponse.json({ songs });
  } catch {
    return NextResponse.json({ error: 'Gagal mencari lagu' }, { status: 502 });
  }
}
