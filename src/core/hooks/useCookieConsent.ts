import { useState, useEffect, useCallback } from 'react';
import { CookieConsentStatus } from '../enums/cookie_consent.enum';
import { getCookie, setCookie } from '@/core/utils/cookieUtils';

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
    let resolvedStatus: CookieConsentStatus = CookieConsentStatus.PENDING;

    try {
      // 1. Check URL query param (transferred during navigation across subdomains)
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);
        const paramConsent = urlParams.get('consent');
        if (paramConsent === CookieConsentStatus.ACCEPTED || paramConsent === CookieConsentStatus.DECLINED) {
          resolvedStatus = paramConsent as CookieConsentStatus;
          // Silently clean ?consent= from URL
          urlParams.delete('consent');
          const newSearch = urlParams.toString();
          const newUrl = window.location.pathname + (newSearch ? `?${newSearch}` : '') + window.location.hash;
          window.history.replaceState({}, '', newUrl);
        }
      }

      // 2. If not from URL param, check cross-subdomain cookie
      if (resolvedStatus === CookieConsentStatus.PENDING) {
        const cookieVal = getCookie(COOKIE_CONSENT_STORAGE_KEY);
        if (cookieVal === CookieConsentStatus.ACCEPTED || cookieVal === CookieConsentStatus.DECLINED) {
          resolvedStatus = cookieVal as CookieConsentStatus;
        }
      }

      // 3. If not from cookie, check localStorage
      if (resolvedStatus === CookieConsentStatus.PENDING) {
        const stored = localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
        if (stored === CookieConsentStatus.ACCEPTED || stored === CookieConsentStatus.DECLINED) {
          resolvedStatus = stored as CookieConsentStatus;
        }
      }

      // If resolved, sync to both cookie and localStorage so all subdomains stay synchronized
      if (resolvedStatus !== CookieConsentStatus.PENDING) {
        setCookie(COOKIE_CONSENT_STORAGE_KEY, resolvedStatus, 31536000);
        try {
          localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, resolvedStatus);
        } catch {}
      }
    } catch {
      resolvedStatus = CookieConsentStatus.PENDING;
    } finally {
      setStatus(resolvedStatus);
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
      // 1. Set cross-subdomain root cookie (1 year = 31536000 seconds)
      setCookie(COOKIE_CONSENT_STORAGE_KEY, newStatus, 31536000);
      // 2. Also set host-only cookie for immediate same-host fallback
      if (typeof document !== 'undefined') {
        const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
        const securePart = isSecure ? '; Secure' : '';
        document.cookie = `${encodeURIComponent(COOKIE_CONSENT_STORAGE_KEY)}=${encodeURIComponent(newStatus)}; path=/; max-age=31536000; SameSite=Lax${securePart}`;
      }
      // 3. Set localStorage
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
