import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Resolves the target host for a given subdomain in production.
 */
function resolveHost(currentHost: string, targetSub?: string): string {
  const cleanBaseHost = currentHost.replace(/^(admin|workspace|www)\./, '');
  return targetSub ? `${targetSub}.${cleanBaseHost}` : cleanBaseHost;
}

function isAllowedOrigin(origin: string): boolean {
  if (!origin) return false;
  try {
    const { hostname } = new URL(origin);
    return (
      hostname === 'learny-labs.com' ||
      hostname.endsWith('.learny-labs.com') ||
      hostname === 'localhost' ||
      hostname.endsWith('.localhost') ||
      hostname.endsWith('.lvh.me')
    );
  } catch {
    return false;
  }
}

function withCors(response: NextResponse, origin: string | null): NextResponse {
  if (origin && isAllowedOrigin(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Credentials', 'true');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
    response.headers.set(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-Requested-With, RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Url'
    );
  }
  return response;
}

export function proxy(request: NextRequest) {
  const origin = request.headers.get('origin');

  // Handle preflight OPTIONS requests immediately
  if (request.method === 'OPTIONS') {
    const preflight = new NextResponse(null, { status: 204 });
    return withCors(preflight, origin);
  }

  const hostname = request.headers.get('host') || '';
  const url = request.nextUrl.clone();
  const { pathname } = url;

  const isAdminSubdomain = hostname.startsWith('admin.') || hostname.startsWith('admin:');
  const isWorkspaceSubdomain = hostname.startsWith('workspace.') || hostname.startsWith('workspace:');

  // Check if this is a background RSC or prefetch request
  const isRsc = url.searchParams.has('_rsc') || request.headers.get('rsc') === '1';
  const isPrefetch =
    request.headers.get('next-router-prefetch') === '1' ||
    request.headers.get('purpose') === 'prefetch';

  // 1. ADMIN SUBDOMAIN (admin.learny-labs.com / admin.localhost:3000)
  if (isAdminSubdomain) {
    if (pathname === '/') {
      url.pathname = '/admin';
      return withCors(NextResponse.rewrite(url), origin);
    }
    // Skip static assets, manifest, favicons, or api
    if (
      pathname.startsWith('/_next') ||
      pathname.startsWith('/api') ||
      pathname.includes('manifest') ||
      pathname.includes('.')
    ) {
      return withCors(NextResponse.next(), origin);
    }
    if (!pathname.startsWith('/admin')) {
      url.pathname = `/admin${pathname}`;
      return withCors(NextResponse.rewrite(url), origin);
    }
    return withCors(NextResponse.next(), origin);
  }

  // 2. WORKSPACE SUBDOMAIN (workspace.learny-labs.com / workspace.localhost:3000)
  if (isWorkspaceSubdomain) {
    if (pathname === '/') {
      url.pathname = '/sessions';
      return withCors(NextResponse.rewrite(url), origin);
    }

    const hasUserSession =
      request.cookies.get('logged_in')?.value === 'true' ||
      Boolean(request.cookies.get('learny_access_token')?.value) ||
      Boolean(request.cookies.get('access_token')?.value);

    if ((pathname === '/login' || pathname.startsWith('/login/')) && hasUserSession) {
      const isLoggingOut = url.searchParams.get('logged_out') === 'true';
      if (!isLoggingOut) {
        if (isRsc || isPrefetch) {
          return withCors(NextResponse.next(), origin);
        }
        url.pathname = '/sessions';
        return withCors(NextResponse.redirect(url), origin);
      }
    }

    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      if (isRsc || isPrefetch) {
        return withCors(NextResponse.next(), origin);
      }
      const subPath = pathname.replace(/^\/admin/, '') || '/';
      const redirectUrl = new URL(subPath, `${request.nextUrl.protocol}//${resolveHost(hostname, 'admin')}`);
      redirectUrl.search = url.search;
      return withCors(NextResponse.redirect(redirectUrl), origin);
    }
    return withCors(NextResponse.next(), origin);
  }

  // 3. MAIN DOMAIN (learny-labs.com / localhost:3000)

  // Redirect /admin paths to admin subdomain
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (isRsc || isPrefetch) {
      return withCors(NextResponse.next(), origin);
    }
    const subPath = pathname.replace(/^\/admin/, '') || '/';
    const redirectUrl = new URL(subPath, `${request.nextUrl.protocol}//${resolveHost(hostname, 'admin')}`);
    redirectUrl.search = url.search;
    return withCors(NextResponse.redirect(redirectUrl), origin);
  }

  // If authenticated user visits /login on main domain, redirect to workspace
  const hasUserSession =
    request.cookies.get('logged_in')?.value === 'true' ||
    Boolean(request.cookies.get('learny_access_token')?.value) ||
    Boolean(request.cookies.get('access_token')?.value);

  if ((pathname === '/login' || pathname.startsWith('/login/')) && hasUserSession) {
    const isLoggingOut = url.searchParams.get('logged_out') === 'true';
    if (!isLoggingOut) {
      if (isRsc || isPrefetch) {
        // Do not redirect background RSC prefetches cross-origin
        return withCors(NextResponse.next(), origin);
      }
      const redirectUrl = new URL('/sessions', `${request.nextUrl.protocol}//${resolveHost(hostname, 'workspace')}`);
      return withCors(NextResponse.redirect(redirectUrl), origin);
    }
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
    if (isRsc || isPrefetch) {
      return withCors(NextResponse.next(), origin);
    }
    const redirectUrl = new URL(pathname, `${request.nextUrl.protocol}//${resolveHost(hostname, 'workspace')}`);
    redirectUrl.search = url.search;
    return withCors(NextResponse.redirect(redirectUrl), origin);
  }

  return withCors(NextResponse.next(), origin);
}

export const middleware = proxy;
export default proxy;

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|woff|woff2|ttf|css|js|webmanifest)).*)',
  ],
};
