'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '@/core/store/authStore';
import { extractRootDomain } from '@/core/utils/cookieUtils';

export const useLandingNav = () => {
  const [isVisible, setIsVisible] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const heroThreshold = Math.min(window.innerHeight * 0.72, 650);

      setIsScrolled(currentScrollY > 80);

      // Visible at top before hero full-screen expansion (<= 80px),
      // Hidden while the hero image expands to full-screen (80px to heroThreshold),
      // Reappears after the hero section (> heroThreshold).
      if (currentScrollY <= 80 || currentScrollY > heroThreshold) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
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
    if (typeof window === 'undefined') return '/sessions';
    const hostname = window.location.hostname;
    const port = window.location.port ? `:${window.location.port}` : '';
    if (hostname.startsWith('workspace.')) {
      return '/sessions';
    }
    if (hostname.includes('localhost')) {
      return `${window.location.protocol}//workspace.localhost${port}/sessions`;
    }
    const rootDomain = extractRootDomain(hostname);
    if (rootDomain) {
      return `${window.location.protocol}//workspace.${rootDomain}${port}/sessions`;
    }
    return '/sessions';
  }, []);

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
  };
};
