'use client';

import { useCallback } from 'react';

/**
 * Hook to reliably navigate from any subdomain (workspace.*, admin.*) back to the main domain landing page.
 */
export const useLandingNavigation = () => {
  const navigateToHome = useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
    }

    if (typeof window === 'undefined') return;

    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';

    if (hostname.startsWith('workspace.') || hostname.startsWith('admin.')) {
      const mainHost = hostname.replace(/^(workspace|admin)\./, '');
      window.location.href = `${window.location.protocol}//${mainHost}${port}/`;
      return;
    }

    window.location.href = '/';
  }, []);

  return {
    navigateToHome,
  };
};
