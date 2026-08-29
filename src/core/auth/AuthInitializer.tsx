'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';

export const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  const fetchUser = useAuthStore((state) => state.fetchUser);
  const syncSession = useAuthStore((state) => state.syncSession);
  const pathname = usePathname();

  useEffect(() => {
    // 1. Landing page (/), legal pages, and admin routes: NEVER call user auth API (0 API calls)
    if (
      pathname === '/' ||
      pathname === '/privacy' ||
      pathname === '/terms' ||
      pathname?.startsWith('/admin')
    ) {
      useAuthStore.setState({ loading: false });
      return;
    }

    // 2. On /login:
    //    If visited on workspace subdomain (e.g. workspace.localhost or workspace.learny-labs.com),
    //    bounce immediately to the Apex domain login screen (e.g. localhost:3000/login or learny-labs.com/login)
    if (pathname === '/login') {
      if (typeof window !== 'undefined') {
        const hostname = window.location.hostname;
        const port = window.location.port ? `:${window.location.port}` : '';
        if (hostname.startsWith('workspace.')) {
          const mainHost = hostname.replace(/^workspace\./, '');
          const target = `${window.location.protocol}//${mainHost}${port}/login`;
          window.location.href = target;
          return;
        }
      }
      useAuthStore.setState({ loading: false, user: null });
      return;
    }

    // 3. Check for cross-subdomain auth_sync token in URL (e.g. after login on apex domain)
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const syncToken = urlParams.get('auth_sync');
      if (syncToken) {
        // Clean URL immediately so token isn't visible
        urlParams.delete('auth_sync');
        const newSearch = urlParams.toString() ? `?${urlParams.toString()}` : '';
        window.history.replaceState({}, document.title, `${window.location.pathname}${newSearch}`);

        // Synchronously initiate syncSession in store (keeps loading: true until done)
        syncSession(syncToken);
        return;
      }
    }

    // 4. Otherwise (protected app routes), fetch user using existing session
    fetchUser();
  }, [fetchUser, syncSession, pathname]);

  return <>{children}</>;
};
