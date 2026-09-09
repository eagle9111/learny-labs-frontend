'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';
import { useProactiveTokenRefresh } from '@/core/hooks/useProactiveTokenRefresh';
import { useIosTouchFeedback } from '@/core/hooks/useIosTouchFeedback';
import { userTokenStorage, purgeLegacyStorageTokens } from '@/core/utils/tokenStorage';
import { clearAllAuthCookies } from '@/core/utils/cookieUtils';

export const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  const fetchUser = useAuthStore((state) => state.fetchUser);
  const pathname = usePathname();
  const hasInitialized = useRef(false);

  // Root-level proactive silent token refresh
  useProactiveTokenRefresh();

  // Root-level iOS Safari instant tap & :active feedback enabler
  useIosTouchFeedback();

  useEffect(() => {
    // Purge any legacy token secrets from localStorage on boot
    purgeLegacyStorageTokens();

    // Strip any stale legacy logged_out query parameter cleanly
    if (typeof window !== 'undefined' && window.location.search.includes('logged_out=')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('logged_out');
      window.history.replaceState({}, '', url.pathname + (url.search ? url.search : ''));
    }

    // Admin routes have isolated AdminAuthGuard
    if (pathname?.startsWith('/admin')) {
      useAuthStore.setState({ loading: false });
      return;
    }

    // Initialize session verification on initial app boot
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      fetchUser();
    }
  }, [fetchUser, pathname]);

  return <>{children}</>;
};
