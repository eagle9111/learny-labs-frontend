'use client';
import { useEffect } from 'react';
import { trackLandingEvent } from '../services/landing-analytics.service';
export function useLandingAnalytics() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-landing-action]') : null;
      if (target) trackLandingEvent('get_started_clicked', { location: target.dataset.landingAction || 'unknown' });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
}
