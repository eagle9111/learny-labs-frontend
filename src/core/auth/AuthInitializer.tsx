'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import { useProactiveTokenRefresh } from '@/core/hooks/useProactiveTokenRefresh';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { clearCookie } from '@/core/utils/cookieUtils';

export const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  const fetchUser = useAuthStore((state) => state.fetchUser);
  const syncSession = useAuthStore((state) => state.syncSession);
  const pathname = usePathname();
  const hasInitialized = useRef(false);

  // Root-level silent token refresh
  useProactiveTokenRefresh();

  useEffect(() => {
    // 1. Admin routes have isolated AdminAuthGuard
    if (pathname?.startsWith('/admin')) {
      useAuthStore.setState({ loading: false });
      return;
    }

    const urlParams = new URLSearchParams(window.location.search);

    // 2. Check for explicit logged_out signal
    if (urlParams.get('logged_out') === 'true') {
      sessionStorage.removeItem('auth_redirect_count');
      urlParams.delete('logged_out');
      const newSearch = urlParams.toString() ? `?${urlParams.toString()}` : '';
      window.history.replaceState({}, document.title, `${window.location.pathname}${newSearch}`);
      userTokenStorage.remove();
      clearCookie('logged_in');
      useAuthStore.setState({ user: null, loading: false });
      return;
    }

    if (urlParams.get('from_workspace') === 'true') {
      urlParams.delete('from_workspace');
      const newSearch = urlParams.toString() ? `?${urlParams.toString()}` : '';
      window.history.replaceState({}, document.title, `${window.location.pathname}${newSearch}`);
    }

    // 4. Check for cross-subdomain auth_sync token in URL (e.g. after login on apex domain)
    const syncToken = urlParams.get('auth_sync');
    if (syncToken) {
      // Clean URL immediately so token isn't visible in browser address bar
      urlParams.delete('auth_sync');
      const newSearch = urlParams.toString() ? `?${urlParams.toString()}` : '';
      window.history.replaceState({}, document.title, `${window.location.pathname}${newSearch}`);

      // Synchronously initiate syncSession in store
      syncSession(syncToken);
      hasInitialized.current = true;
      return;
    }

    // 5. Verify existing session using tokens or cookies (only once on app boot)
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      fetchUser();
    }
  }, [fetchUser, syncSession, pathname]);

  return <>{children}</>;
};
