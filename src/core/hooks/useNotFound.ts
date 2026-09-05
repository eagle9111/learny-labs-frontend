'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/core/store/authStore';

export interface UseNotFoundReturn {
  isWorkspace: boolean;
  isAuthenticated: boolean;
  workspaceHref: string;
  homeHref: string;
  handleGoBack: () => void;
}

export const useNotFound = (): UseNotFoundReturn => {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = Boolean(user);

  const isWorkspace =
    typeof window !== 'undefined' &&
    (window.location.hostname.startsWith('workspace.') ||
      window.location.hostname.startsWith('workspace:'));

  const getWorkspaceHref = (): string => {
    if (typeof window === 'undefined') return '/sessions';
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';

    if (isWorkspace) {
      return '/sessions';
    }
    if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
      return `${window.location.protocol}//workspace.localhost${port}/sessions`;
    }
    if (hostname === 'lvh.me' || hostname.endsWith('.lvh.me')) {
      return `${window.location.protocol}//workspace.lvh.me${port}/sessions`;
    }
    if (hostname === 'learny-labs.com' || hostname.endsWith('.learny-labs.com')) {
      return 'https://workspace.learny-labs.com/sessions';
    }
    return '/sessions';
  };

  const getHomeHref = (): string => {
    if (typeof window === 'undefined') return '/';
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';

    if (isWorkspace) {
      const mainHost = hostname.replace(/^workspace\./, '');
      return `${window.location.protocol}//${mainHost}${port}/`;
    }
    return '/';
  };

  const handleGoBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.replace(getWorkspaceHref());
    }
  };

  return {
    isWorkspace,
    isAuthenticated,
    workspaceHref: getWorkspaceHref(),
    homeHref: getHomeHref(),
    handleGoBack,
  };
};
