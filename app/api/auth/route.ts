import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { code } = await req.json();

  if (typeof code !== 'string' || code.length === 0) {
    return NextResponse.json({ ok: false, error: 'Kode kosong' }, { status: 400 });
  }

  if (code !== process.env.SITE_PASSCODE) {
    return NextResponse.json({ ok: false, error: 'Kode salah' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set('vault_auth', code, {
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, // 30 hari
    path: '/',
  });
  return res;
}
