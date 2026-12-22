import { del } from '@vercel/blob';
import { NextResponse } from 'next/server';

export async function DELETE(req: Request) {
  const { url } = await req.json().catch(() => ({ url: '' }));
  if (!url) return NextResponse.json({ error: 'URL kosong' }, { status: 400 });
  await del(url);
  return NextResponse.json({ ok: true });
}
