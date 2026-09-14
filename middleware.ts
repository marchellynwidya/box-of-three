import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isPublic =
    pathname.startsWith('/lock') ||
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon');

  const authed = req.cookies.get('vault_auth')?.value === process.env.SITE_PASSCODE;

  if (!authed && !isPublic) {
    return NextResponse.redirect(new URL('/lock', req.url));
  }

  if (authed && pathname.startsWith('/lock')) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
