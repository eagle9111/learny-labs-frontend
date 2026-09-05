'use client';

import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import { useProjectStore } from '@/core/store/projectStore';
import { useProactiveTokenRefresh } from '@/core/hooks/useProactiveTokenRefresh';

export interface UseAppLayoutProps {
  isWorkspaceSubdomain?: boolean;
}

export interface UseAppLayoutReturn {
  user: ReturnType<typeof useAuthStore.getState>['user'];
  isCreateProjectModalOpen: boolean;
  closeCreateProjectModal: () => void;
  isMobileNavOpen: boolean;
  closeMobileNav: () => void;
  shouldBypassLayout: boolean;
  showSidebar: boolean;
}

export const useAppLayout = ({
  isWorkspaceSubdomain = false,
}: UseAppLayoutProps = {}): UseAppLayoutReturn => {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);

  // Proactive silent token refresh — keeps the session alive even when the user is idle
  useProactiveTokenRefresh();

  const isCreateProjectModalOpen = useProjectStore(
    (state) => state.isCreateProjectModalOpen
  );
  const closeCreateProjectModal = useProjectStore(
    (state) => state.closeCreateProjectModal
  );
  const isMobileNavOpen = useProjectStore((state) => state.isMobileNavOpen);
  const closeMobileNav = useProjectStore((state) => state.closeMobileNav);

  const isWorkspace =
    isWorkspaceSubdomain ||
    (typeof window !== 'undefined' &&
      (window.location.hostname.startsWith('workspace.') ||
        window.location.hostname.startsWith('workspace:')));

  // On apex domain (localhost:3000 or learny-labs.com), '/' is the public marketing landing page.
  // On the workspace subdomain, '/' is rewritten to '/sessions' and is the workspace dashboard.
  const isLandingPage = !isWorkspace && pathname === '/';
  const isLoginPage = pathname === '/login' || Boolean(pathname?.startsWith('/login/'));
  const isLegalPage = pathname === '/privacy' || pathname === '/terms';
  const isClassroomPage = pathname?.startsWith('/classroom');
  const isAdminPage = pathname?.startsWith('/admin');

  // Known workspace routes (on workspace subdomain, '/' rewrites to '/sessions')
  const isWorkspaceDashboard = isWorkspace && pathname === '/';
  const isKnownWorkspaceRoute =
    isWorkspaceDashboard ||
    [
      '/sessions',
      '/classroom',
      '/analytics',
      '/manage-users',
      '/notifications',
    ].some((prefix) => pathname?.startsWith(prefix));

  // 404 routes, admin, landing, and login pages bypass the app layout completely to cover full page
  const isNotFoundRoute =
    !isKnownWorkspaceRoute && !isLoginPage && !isLegalPage && !isLandingPage && !isAdminPage;

  const shouldBypassLayout = Boolean(isAdminPage || isLandingPage || isLoginPage || isNotFoundRoute);
  const showSidebar =
    Boolean(user) && !isLoginPage && !isLegalPage && !isClassroomPage && !isNotFoundRoute;

  return {
    user,
    isCreateProjectModalOpen,
    closeCreateProjectModal,
    isMobileNavOpen,
    closeMobileNav,
    shouldBypassLayout,
    showSidebar,
  };
};
