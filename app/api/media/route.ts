import { NextRequest, NextResponse } from 'next/server';
import { list } from '@vercel/blob';

function parseUploader(pathname: string) {
  // format: "photos/Nama__1699999999-file.jpg"
  const fileName = pathname.split('/').pop() ?? '';
  const [maybeName] = fileName.split('__');
  return maybeName && fileName.includes('__') ? maybeName : 'Seseorang';
}

export async function GET(req: NextRequest) {
  const authed = req.cookies.get('vault_auth')?.value === process.env.SITE_PASSCODE;
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const [photos, audio] = await Promise.all([
    list({ prefix: 'photos/' }),
    list({ prefix: 'audio/' }),
  ]);

  const mapItem = (b: (typeof photos.blobs)[number]) => ({
    url: b.url,
    pathname: b.pathname,
    uploadedAt: b.uploadedAt,
    uploader: parseUploader(b.pathname),
  });

  return NextResponse.json({
    photos: photos.blobs
      .map(mapItem)
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()),
    audio: audio.blobs
      .map(mapItem)
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()),
  });
}
