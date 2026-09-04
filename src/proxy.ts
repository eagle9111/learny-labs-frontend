import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Resolves the target host for a given subdomain in production.
 */
function resolveHost(currentHost: string, targetSub?: string): string {
  const cleanBaseHost = currentHost.replace(/^(admin|workspace|www)\./, '');
  return targetSub ? `${targetSub}.${cleanBaseHost}` : cleanBaseHost;
}

export function proxy(request: NextRequest) {
  const hostname = request.headers.get('host') || '';
  const url = request.nextUrl.clone();
  const { pathname } = url;
  const isLocalhost = hostname.includes('localhost') || hostname.includes('127.0.0.1');

  const isAdminSubdomain = hostname.startsWith('admin.') || hostname.startsWith('admin:');
  const isWorkspaceSubdomain = hostname.startsWith('workspace.') || hostname.startsWith('workspace:');

  // 1. ADMIN SUBDOMAIN (admin.learny-labs.com / admin.localhost:3000)
  if (isAdminSubdomain) {
    if (pathname === '/') {
      url.pathname = '/admin';
      return NextResponse.rewrite(url);
    }
    if (!pathname.startsWith('/admin')) {
      url.pathname = `/admin${pathname}`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  // 2. WORKSPACE SUBDOMAIN (workspace.learny-labs.com / workspace.localhost:3000)
  if (isWorkspaceSubdomain) {
    // Login page must never be on workspace subdomain -> redirect to main domain
    if (pathname === '/login' || pathname.startsWith('/login/')) {
      const redirectUrl = new URL(pathname, `${request.nextUrl.protocol}//${resolveHost(hostname)}`);
      redirectUrl.search = url.search;
      return NextResponse.redirect(redirectUrl);
    }

    if (pathname === '/') {
      url.pathname = '/sessions';
      return NextResponse.rewrite(url);
    }
    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      const subPath = pathname.replace(/^\/admin/, '') || '/';
      const redirectUrl = new URL(subPath, `${request.nextUrl.protocol}//${resolveHost(hostname, 'admin')}`);
      redirectUrl.search = url.search;
      return NextResponse.redirect(redirectUrl);
    }
    return NextResponse.next();
  }

  // 3. MAIN DOMAIN (learny-labs.com / localhost:3000)

  // Redirect /admin paths to admin subdomain
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const subPath = pathname.replace(/^\/admin/, '') || '/';
    const redirectUrl = new URL(subPath, `${request.nextUrl.protocol}//${resolveHost(hostname, 'admin')}`);
    redirectUrl.search = url.search;
    return NextResponse.redirect(redirectUrl);
  }

  // Redirect workspace application paths to workspace subdomain
  const isWorkspacePath =
    pathname === '/sessions' ||
    pathname.startsWith('/sessions/') ||
    pathname.startsWith('/classroom/') ||
    pathname === '/manage-users' ||
    pathname === '/analytics' ||
    pathname === '/notifications';

  if (isWorkspacePath) {
    const redirectUrl = new URL(pathname, `${request.nextUrl.protocol}//${resolveHost(hostname, 'workspace')}`);
    redirectUrl.search = url.search;
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

export const middleware = proxy;
export default proxy;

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
