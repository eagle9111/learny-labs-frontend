import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import { appendConsentParam } from '@/core/utils/cookieUtils';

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

  const publicRoutes = isWorkspace
    ? ['/pricing', '/privacy', '/terms', '/refund']
    : ['/', '/pricing', '/contact', '/privacy', '/terms', '/refund'];

  const protectedRoutePrefixes = [
    '/sessions',
    '/classroom',
    '/analytics',
    '/manage-users',
    '/notifications',
  ];

  const isProtectedRoute = isWorkspace
    ? !publicRoutes.includes(pathname) && pathname !== '/login' && !pathname?.startsWith('/login/')
    : protectedRoutePrefixes.some((prefix) => pathname?.startsWith(prefix));

  const isGuestOnlyRoute = pathname === '/login' || pathname?.startsWith('/login/');
  const isAdminRoute = pathname?.startsWith('/admin');

  const redirectToWorkspace = () => {
    if (typeof window === 'undefined') return;
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';

    if (hostname.startsWith('workspace.')) {
      window.location.href = '/sessions';
      return;
    }

    if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
      window.location.href = '/sessions';
      return;
    }

    if (hostname === 'lvh.me' || hostname.endsWith('.lvh.me')) {
      window.location.href = appendConsentParam(`${window.location.protocol}//workspace.lvh.me${port}/sessions`);
      return;
    }

    if (hostname.endsWith('learny-labs.com')) {
      window.location.href = appendConsentParam(`${window.location.protocol}//workspace.learny-labs.com${port}/sessions`);
      return;
    }

    window.location.href = '/sessions';
  };

  useEffect(() => {
    if (isAdminRoute) return;
    if (loading) return;

    // Authenticated user on /login → redirect to workspace
    if (isGuestOnlyRoute && user) {
      redirectToWorkspace();
      return;
    }

    // Unauthenticated user on protected route → redirect to login on current domain
    if (isProtectedRoute && !user) {
      if (typeof window !== 'undefined') {
        router.push('/login');
      }
    }
  }, [user, loading, pathname, isGuestOnlyRoute, isProtectedRoute, isAdminRoute, router]);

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
