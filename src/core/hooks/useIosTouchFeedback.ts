'use client';

import { useEffect } from 'react';

/**
 * Hook to enable native-feeling iOS Safari button press feedback across the entire app.
 * 
 * By default, iOS WebKit disables the CSS :active pseudo-class on touch devices
 * unless a touchstart event listener is registered on the window or document.
 * Registering a passive listener unlocks 0ms active press feedback across all buttons and touch controls.
 */
export const useIosTouchFeedback = () => {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const noop = () => {};
    // Passive listener ensures zero performance overhead on scrolling or gestures
    window.addEventListener('touchstart', noop, { passive: true });

    return () => {
      window.removeEventListener('touchstart', noop);
    };
  }, []);
};
