import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const hostname = request.headers.get('host') || '';
  const url = request.nextUrl.clone();
  const { pathname } = url;

  // Detect if current request is already on the admin subdomain
  const isAdminSubdomain =
    hostname.startsWith('admin.') || hostname.startsWith('admin:');

  // 1. Auto-Redirect: If accessing via main domain /admin path, redirect to admin subdomain
  if (!isAdminSubdomain && (pathname === '/admin' || pathname.startsWith('/admin/'))) {
    const subPath = pathname.replace(/^\/admin/, '') || '/';

    let adminHost = hostname;
    if (hostname.includes('localhost')) {
      adminHost = `admin.${hostname}`;
    } else if (hostname.includes('learny-labs.com')) {
      adminHost = 'admin.learny-labs.com';
    } else {
      adminHost = `admin.${hostname.replace(/^www\./, '')}`;
    }

    const redirectUrl = new URL(subPath, `${request.nextUrl.protocol}//${adminHost}`);
    redirectUrl.search = url.search;
    return NextResponse.redirect(redirectUrl);
  }

  // 2. Subdomain Rewrites: Map subdomain routes (e.g. /overview, /login) internally to /admin/*
  if (isAdminSubdomain) {
    if (pathname === '/') {
      url.pathname = '/admin';
      return NextResponse.rewrite(url);
    }

    if (!pathname.startsWith('/admin')) {
      url.pathname = `/admin${pathname}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api
     * - _next/static
     * - _next/image
     * - favicon.ico
     * - static asset extensions
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|woff|woff2|ttf|css|js)).*)',
  ],
};
