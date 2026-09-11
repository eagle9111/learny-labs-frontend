import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Resolves the target host for a given subdomain in production.
 */
function resolveHost(currentHost: string, targetSub?: string): string {
  const cleanBaseHost = currentHost.replace(/^(admin|workspace|www)\./, '');
  return targetSub ? `${targetSub}.${cleanBaseHost}` : cleanBaseHost;
}

function supportsSubdomains(hostname: string): boolean {
  const cleanHost = hostname.split(':')[0].toLowerCase();
  return (
    cleanHost === 'learny-labs.com' ||
    cleanHost.endsWith('.learny-labs.com') ||
    cleanHost === 'lvh.me' ||
    cleanHost.endsWith('.lvh.me')
  );
}

function isAllowedOrigin(origin: string): boolean {
  if (!origin) return false;
  try {
    const { hostname } = new URL(origin);
    return (
      hostname === 'learny-labs.com' ||
      hostname.endsWith('.learny-labs.com') ||
      hostname.endsWith('.vercel.app') ||
      hostname.includes('ngrok') ||
      hostname === 'localhost' ||
      hostname.endsWith('.localhost') ||
      hostname === 'lvh.me' ||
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
      '*'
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
  const cleanHost = hostname.split(':')[0].toLowerCase();

  // Redirect legacy/stale *.localhost requests (e.g. workspace.localhost:3000) back to localhost:3000
  // Browsers forbid cross-subdomain cookies on .localhost (RFC 6265), so local dev runs cleanly on localhost
  if (cleanHost.endsWith('.localhost')) {
    const port = request.nextUrl.port ? `:${request.nextUrl.port}` : '';
    const isLocalAdmin = cleanHost.startsWith('admin.') || cleanHost.startsWith('admin:');
    let targetPath = pathname;
    if (isLocalAdmin && !targetPath.startsWith('/admin')) {
      targetPath = `/admin${targetPath === '/' ? '' : targetPath}`;
    } else if (!isLocalAdmin && targetPath === '/') {
      targetPath = '/sessions';
    }
    const redirectUrl = new URL(targetPath, `${request.nextUrl.protocol}//localhost${port}`);
    redirectUrl.search = url.search;
    return withCors(NextResponse.redirect(redirectUrl), origin);
  }

  // Single-domain deployments (localhost, Vercel *.vercel.app, ngrok, preview deploys) do NOT have nested subdomains.
  // Never redirect to workspace.* or admin.* on these environments.
  if (!supportsSubdomains(hostname)) {
    return withCors(NextResponse.next(), origin);
  }

  const isAdminSubdomain = hostname.startsWith('admin.') || hostname.startsWith('admin:');
  const isWorkspaceSubdomain = hostname.startsWith('workspace.') || hostname.startsWith('workspace:');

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

    // Let /login render normally; client-side hooks handle redirect logic
    if (pathname === '/login' || pathname.startsWith('/login/')) {
      return withCors(NextResponse.next(), origin);
    }

    // /admin on workspace → redirect to admin subdomain (not RSC-sensitive, rare user action)
    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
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
    const subPath = pathname.replace(/^\/admin/, '') || '/';
    const redirectUrl = new URL(subPath, `${request.nextUrl.protocol}//${resolveHost(hostname, 'admin')}`);
    redirectUrl.search = url.search;
    return withCors(NextResponse.redirect(redirectUrl), origin);
  }

  // Redirect /login paths to workspace subdomain so all auth and tokens stay on workspace
  if (pathname === '/login' || pathname.startsWith('/login/')) {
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
