import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { extractRootDomain } from '@/core/utils/cookieUtils';

export interface UseAuthGuardProps {
  isWorkspaceSubdomain?: boolean;
}

export interface UseAuthGuardReturn {
  isLoading: boolean;
  isAdminRoute: boolean;
  isGuestOnlyRoute: boolean;
  shouldRender: boolean;
}

export const useAuthGuard = ({
  isWorkspaceSubdomain = false,
}: UseAuthGuardProps = {}): UseAuthGuardReturn => {
  const user = useAuthStore((state) => state.user);
  const loading = useAuthStore((state) => state.loading);
  const router = useRouter();
  const pathname = usePathname();

  const isWorkspace =
    isWorkspaceSubdomain ||
    (typeof window !== 'undefined' &&
      (window.location.hostname.startsWith('workspace.') ||
        window.location.hostname.startsWith('workspace:')));

  // Public accessible routes for both guests and authenticated users.
  // Note: On the workspace subdomain, '/' is rewritten to '/sessions' and is strictly protected.
  const publicRoutes = isWorkspace
    ? ['/privacy', '/terms']
    : ['/', '/privacy', '/terms'];
  const isPublicAccessibleRoute = publicRoutes.includes(pathname);

  // Explicit protected route prefixes for the apex domain
  const protectedRoutePrefixes = [
    '/sessions',
    '/classroom',
    '/analytics',
    '/manage-users',
    '/notifications',
  ];

  // On workspace subdomain: everything is protected except /privacy and /terms.
  // On apex domain: only explicit workspace routes are protected; all other routes (marketing, legal, 404s) can render.
  const isProtectedRoute = isWorkspace
    ? !publicRoutes.includes(pathname)
    : protectedRoutePrefixes.some((prefix) => pathname?.startsWith(prefix));

  // Guest-only routes — only accessible when NOT authenticated
  const isGuestOnlyRoute = pathname === '/login' || pathname?.startsWith('/login/');

  // Admin routes have their own isolated AdminAuthGuard
  const isAdminRoute = pathname?.startsWith('/admin');

  // Redirection helper for authenticated users accessing guest-only routes
  const redirectToWorkspace = () => {
    if (typeof window === 'undefined') return;
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const refreshToken = userTokenStorage.getRefreshToken();
    const syncParam = refreshToken ? `?auth_sync=${encodeURIComponent(refreshToken)}` : '';

    if (hostname.startsWith('workspace.')) {
      window.location.href = '/sessions';
      return;
    }

    if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
      window.location.href = `${window.location.protocol}//workspace.localhost${port}/sessions${syncParam}`;
      return;
    }

    const rootDomain = extractRootDomain(hostname);
    if (rootDomain) {
      window.location.href = `${window.location.protocol}//workspace.${rootDomain}${port}/sessions${syncParam}`;
      return;
    }

    window.location.href = `/sessions${syncParam}`;
  };

  useEffect(() => {
    if (isAdminRoute) return;

    // 1. Authenticated user trying to access guest-only routes (e.g. /login) -> bounce to workspace
    if (isGuestOnlyRoute) {
      const hasToken = typeof window !== 'undefined' && Boolean(userTokenStorage.get() || userTokenStorage.getRefreshToken());
      if (user || hasToken) {
        redirectToWorkspace();
      }
      return;
    }

    if (loading) return;

    // 2. Unauthenticated user trying to access protected routes -> send to /login
    if (isProtectedRoute && !user && !isGuestOnlyRoute) {
      router.push('/login');
    }
  }, [user, loading, pathname, isGuestOnlyRoute, isProtectedRoute, isAdminRoute, router]);

  // Determine if the route should render:
  // - Admin routes: delegated to AdminAuthGuard
  // - Guest-only routes (/login): ONLY render if auth check is complete, user is NOT logged in, and no valid token exists
  // - Protected routes (/sessions, etc.): ONLY render if auth check is complete AND user IS logged in
  // - All other routes (marketing, legal, 404s): render immediately
  let shouldRender = false;
  if (isAdminRoute) {
    shouldRender = true;
  } else if (isGuestOnlyRoute) {
    const hasToken = typeof window !== 'undefined' && Boolean(userTokenStorage.get() || userTokenStorage.getRefreshToken());
    shouldRender = !loading && !user && !hasToken;
  } else if (isProtectedRoute) {
    shouldRender = !loading && Boolean(user);
  } else {
    shouldRender = true;
  }

  return {
    isLoading: !shouldRender,
    isAdminRoute: Boolean(isAdminRoute),
    isGuestOnlyRoute,
    shouldRender,
  };
};
