'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/core/store/authStore';
import { extractRootDomain, appendConsentParam } from '@/core/utils/cookieUtils';

export const useLandingNav = () => {
  const [isVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 20);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen((prev) => !prev);
  }, []);

  const user = useAuthStore((state) => state.user);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const getWorkspaceUrl = useCallback(() => {
    if (!isMounted || typeof window === 'undefined') return '/sessions';
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';

    if (hostname.startsWith('workspace.')) {
      return '/sessions';
    }
    if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
      return '/sessions';
    }
    if (hostname === 'lvh.me' || hostname.endsWith('.lvh.me')) {
      return appendConsentParam(`${window.location.protocol}//workspace.lvh.me${port}/sessions`);
    }
    if (hostname.endsWith('learny-labs.com')) {
      return appendConsentParam(`${window.location.protocol}//workspace.learny-labs.com${port}/sessions`);
    }
    return '/sessions';
  }, [isMounted]);

  const getWorkspaceLoginUrl = useCallback((mode?: string) => {
    const fallback = mode ? `/login?mode=${mode}` : '/login';
    if (!isMounted || typeof window === 'undefined') return fallback;
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    const query = mode ? `?mode=${mode}` : '';

    if (hostname.startsWith('workspace.')) {
      return `/login${query}`;
    }
    if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
      return fallback;
    }
    if (hostname === 'lvh.me' || hostname.endsWith('.lvh.me')) {
      return appendConsentParam(`${window.location.protocol}//workspace.lvh.me${port}/login${query}`);
    }
    if (hostname.endsWith('learny-labs.com')) {
      return appendConsentParam(`${window.location.protocol}//workspace.learny-labs.com${port}/login${query}`);
    }
    return fallback;
  }, [isMounted]);

  const handleNavClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const targetId = href.replace('#', '');
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
      setIsMobileMenuOpen(false);
    }
  }, []);

  return {
    isVisible,
    isScrolled,
    isMobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    handleNavClick,
    user,
    getWorkspaceUrl,
    getWorkspaceLoginUrl,
  };
};
