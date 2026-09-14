import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';

export async function POST(req: NextRequest) {
  const authed = req.cookies.get('vault_auth')?.value === process.env.SITE_PASSCODE;
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get('file') as File | null;
  const kind = form.get('kind') as string | null; // 'photo' | 'audio'
  const uploader = (form.get('uploader') as string | null) ?? 'Seseorang';

  if (!file) {
    return NextResponse.json({ error: 'Tidak ada file' }, { status: 400 });
  }

  const prefix = kind === 'audio' ? 'audio' : 'photos';
  const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
  const safeUploader = uploader.replace(/[^a-zA-Z0-9\-_]/g, '_').slice(0, 24) || 'Seseorang';

  // Nama uploader disisipkan di path filenya sendiri (before "__"),
  // supaya bisa ditampilkan lagi di galeri tanpa perlu database terpisah.
  const blob = await put(`${prefix}/${safeUploader}__${Date.now()}-${safeName}`, file, {
    access: 'public',
    addRandomSuffix: true,
  });

  return NextResponse.json(blob);
}

// Batas ukuran body default Next.js cukup untuk foto/lagu biasa,
// tapi kalau butuh file besar, naikkan lewat vercel.json (lihat README).
export const runtime = 'nodejs';
