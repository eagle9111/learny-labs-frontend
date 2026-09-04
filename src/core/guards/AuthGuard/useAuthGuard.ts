import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import { userTokenStorage } from '@/core/utils/tokenStorage';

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
  const guestOnlyRoutes = ['/login'];
  const isGuestOnlyRoute = guestOnlyRoutes.includes(pathname);

  // Admin routes have their own isolated AdminAuthGuard
  const isAdminRoute = pathname?.startsWith('/admin');

  // Redirection helper for authenticated users accessing guest-only routes
  const redirectToWorkspace = () => {
    if (typeof window === 'undefined') return;
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const refreshToken = userTokenStorage.getRefreshToken();
    const syncParam = refreshToken ? `?auth_sync=${encodeURIComponent(refreshToken)}` : '';

    // 1. Localhost cross-subdomain redirect
    if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
      if (!hostname.startsWith('workspace.')) {
        window.location.href = `${window.location.protocol}//workspace.localhost${port}/sessions${syncParam}`;
        return;
      }
    } 
    // 2. Production cross-subdomain redirect (strict boundary match)
    else if (hostname === 'learny-labs.com' || hostname.endsWith('.learny-labs.com')) {
      if (!hostname.startsWith('workspace.')) {
        window.location.href = `https://workspace.learny-labs.com/sessions${syncParam}`;
        return;
      }
    }

    // 3. Same-origin fallback: instantaneous Next.js client-side navigation
    router.replace(`/sessions${syncParam}`);
  };

  useEffect(() => {
    if (loading || isAdminRoute) return;

    // 1. Authenticated user trying to access guest-only routes (e.g. /login) -> bounce to workspace
    if (isGuestOnlyRoute) {
      if (user) {
        if (typeof window !== 'undefined') {
          const urlParams = new URLSearchParams(window.location.search);
          const isBounceBack =
            urlParams.get('from_workspace') === 'true' ||
            urlParams.get('logged_out') === 'true' ||
            sessionStorage.getItem('auth_redirect_attempt') === '1';

          if (isBounceBack) {
            // Break infinite redirect loop: clear stale apex session and stay on login
            sessionStorage.removeItem('auth_redirect_attempt');
            userTokenStorage.remove();
            import('@/core/utils/cookieUtils').then(({ clearCookie }) => clearCookie('logged_in'));
            useAuthStore.setState({ user: null, loading: false });
            return;
          }

          // First legitimate redirect attempt
          sessionStorage.setItem('auth_redirect_attempt', '1');
          redirectToWorkspace();
          return;
        }
      } else {
        // Unauthenticated guest on login — clear redirect count
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('auth_redirect_attempt');
        }
      }
      return;
    }

    // 2. Clear redirect count when successfully accessing a protected or public route
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('auth_redirect_attempt');
    }

    // 3. Unauthenticated user trying to access protected routes -> bounce to apex /login
    if (isProtectedRoute && !user && !isGuestOnlyRoute) {
      if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        const port = window.location.port ? `:${window.location.port}` : '';
        if (hostname.startsWith('workspace.') || hostname.startsWith('admin.')) {
          const mainHost = hostname.replace(/^(workspace|admin)\./, '');
          const target = `${window.location.protocol}//${mainHost}${port}/login?from_workspace=true`;
          window.location.href = target;
          return;
        }
      }
      router.push('/login');
    }
  }, [user, loading, pathname, isGuestOnlyRoute, isProtectedRoute, isAdminRoute, router]);

  // Determine if the route should render:
  // - Admin routes: delegated to AdminAuthGuard
  // - Guest-only routes (/login): ONLY render if auth check is complete AND user is NOT logged in
  // - Protected routes (/sessions, etc.): ONLY render if auth check is complete AND user IS logged in
  // - All other routes (marketing, legal, 404s): render immediately
  let shouldRender = false;
  if (isAdminRoute) {
    shouldRender = true;
  } else if (isGuestOnlyRoute) {
    shouldRender = !loading && !user;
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
