'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/core/store/authStore';
import { appendConsentParam } from '@/core/utils/cookieUtils';

export const useLandingNav = () => {
  const isVisible = true;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false);
      if (event.key === 'Tab') {
        const elements = Array.from(document.querySelectorAll<HTMLElement>('header a, header button')).filter(element => element.getClientRects().length > 0);
        const first = elements[0], last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', onKeyDown); };
  }, [isMobileMenuOpen]);

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen((prev) => !prev);
  }, []);

  const user = useAuthStore((state) => state.user);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const getWorkspaceUrl = useCallback(() => {
    if (typeof window === 'undefined') return '/sessions';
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
  }, []);

  const getWorkspaceLoginUrl = useCallback((mode?: string) => {
    const fallback = mode ? `/login?mode=${mode}` : '/login';
    if (typeof window === 'undefined') return fallback;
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
  }, []);

  const handleNavClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (typeof window !== 'undefined' && window.location.pathname === '/') {
      const targetId = href.replace(/^\/?#/, '');
      const element = document.getElementById(targetId);
      if (element) {
        e.preventDefault();
        element.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          block: 'start',
        });
        setIsMobileMenuOpen(false);
        return;
      }
    }
    setIsMobileMenuOpen(false);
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
