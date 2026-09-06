import { useState, useEffect, useCallback } from 'react';
import { CookieConsentStatus } from '../enums/cookie_consent.enum';

export const COOKIE_CONSENT_STORAGE_KEY = 'learny_cookie_consent';
export const COOKIE_CONSENT_EVENT = 'learny_cookie_consent_change';

export interface UseCookieConsentReturn {
  status: CookieConsentStatus;
  isBannerOpen: boolean;
  isCustomizing: boolean;
  analyticsEnabled: boolean;
  toggleCustomize: () => void;
  toggleAnalytics: () => void;
  acceptCookies: () => void;
  declineCookies: () => void;
  saveCustomPreferences: () => void;
}

export const useCookieConsent = (): UseCookieConsentReturn => {
  const [status, setStatus] = useState<CookieConsentStatus>(CookieConsentStatus.PENDING);
  const [isInitialized, setIsInitialized] = useState<boolean>(false);
  const [isCustomizing, setIsCustomizing] = useState<boolean>(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState<boolean>(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (stored === CookieConsentStatus.ACCEPTED) {
        setStatus(CookieConsentStatus.ACCEPTED);
      } else if (stored === CookieConsentStatus.DECLINED) {
        setStatus(CookieConsentStatus.DECLINED);
      } else {
        setStatus(CookieConsentStatus.PENDING);
      }
    } catch {
      setStatus(CookieConsentStatus.PENDING);
    } finally {
      setIsInitialized(true);
    }

    const handleConsentEvent = (e: Event) => {
      const customEvent = e as CustomEvent<CookieConsentStatus>;
      if (customEvent.detail) {
        setStatus(customEvent.detail);
      }
    };

    window.addEventListener(COOKIE_CONSENT_EVENT, handleConsentEvent);
    return () => {
      window.removeEventListener(COOKIE_CONSENT_EVENT, handleConsentEvent);
    };
  }, []);

  const dispatchConsentChoice = useCallback((newStatus: CookieConsentStatus, allowAnalytics: boolean) => {
    try {
      localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, newStatus);
    } catch {}
    setStatus(newStatus);
    setIsCustomizing(false);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent<CookieConsentStatus>(COOKIE_CONSENT_EVENT, {
          detail: newStatus,
        })
      );

      const win = window as unknown as { gtag?: (...args: unknown[]) => void };
      if (typeof win.gtag === 'function') {
        win.gtag('consent', 'update', {
          analytics_storage: allowAnalytics ? 'granted' : 'denied',
          ad_storage: allowAnalytics ? 'granted' : 'denied',
        });
      }
    }
  }, []);

  const acceptCookies = useCallback(() => {
    dispatchConsentChoice(CookieConsentStatus.ACCEPTED, true);
  }, [dispatchConsentChoice]);

  const declineCookies = useCallback(() => {
    dispatchConsentChoice(CookieConsentStatus.DECLINED, false);
  }, [dispatchConsentChoice]);

  const saveCustomPreferences = useCallback(() => {
    dispatchConsentChoice(
      analyticsEnabled ? CookieConsentStatus.ACCEPTED : CookieConsentStatus.DECLINED,
      analyticsEnabled
    );
  }, [analyticsEnabled, dispatchConsentChoice]);

  const toggleCustomize = useCallback(() => {
    setIsCustomizing((prev) => !prev);
  }, []);

  const toggleAnalytics = useCallback(() => {
    setAnalyticsEnabled((prev) => !prev);
  }, []);

  const isBannerOpen = isInitialized && status === CookieConsentStatus.PENDING;

  return {
    status,
    isBannerOpen,
    isCustomizing,
    analyticsEnabled,
    toggleCustomize,
    toggleAnalytics,
    acceptCookies,
    declineCookies,
    saveCustomPreferences,
  };
};
