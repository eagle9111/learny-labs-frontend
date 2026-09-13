'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/core/store/authStore';
import { appendConsentParam } from '@/core/utils/cookieUtils';

export const useLandingNav = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const checkShouldHideNav = () => {
      // In the hero top area, the navbar must ALWAYS be visible
      if (typeof window !== 'undefined' && window.scrollY < 120) {
        return false;
      }

      const targets = document.querySelectorAll(
        '[data-hide-nav="true"], #showcase, #ace-every-subject'
      );

      for (let i = 0; i < targets.length; i++) {
        const el = targets[i];
        const rect = el.getBoundingClientRect();
        // Only hide when the target actively reaches or covers the top navbar zone
        if (rect.top <= 64 && rect.bottom >= 64) {
          return true;
        }
      }
      return false;
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 20);

      const shouldHide = checkShouldHideNav();
      setIsVisible(!shouldHide);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    // Catch initial layout shifts & image loads
    const t1 = setTimeout(handleScroll, 50);
    const t2 = setTimeout(handleScroll, 200);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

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
      const targetId = href.startsWith('/') ? href.replace(/^\//, '') : href.replace('#', '');
      const element = document.getElementById(targetId);
      if (element) {
        e.preventDefault();
        element.scrollIntoView({
          behavior: 'smooth',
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
