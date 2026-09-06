import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useCookieConsent, COOKIE_CONSENT_STORAGE_KEY } from '../useCookieConsent';
import { CookieConsentStatus } from '../../enums/cookie_consent.enum';

describe('useCookieConsent hook', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('initializes with PENDING status and opens banner if no stored consent', () => {
    const { result } = renderHook(() => useCookieConsent());

    expect(result.current.status).toBe(CookieConsentStatus.PENDING);
    expect(result.current.isBannerOpen).toBe(true);
  });

  it('initializes with ACCEPTED status and hides banner if previously accepted', () => {
    localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, CookieConsentStatus.ACCEPTED);

    const { result } = renderHook(() => useCookieConsent());

    expect(result.current.status).toBe(CookieConsentStatus.ACCEPTED);
    expect(result.current.isBannerOpen).toBe(false);
  });

  it('updates status to ACCEPTED and closes banner on acceptCookies', () => {
    const { result } = renderHook(() => useCookieConsent());

    act(() => {
      result.current.acceptCookies();
    });

    expect(result.current.status).toBe(CookieConsentStatus.ACCEPTED);
    expect(result.current.isBannerOpen).toBe(false);
    expect(localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)).toBe(CookieConsentStatus.ACCEPTED);
  });

  it('updates status to DECLINED and closes banner on declineCookies', () => {
    const { result } = renderHook(() => useCookieConsent());

    act(() => {
      result.current.declineCookies();
    });

    expect(result.current.status).toBe(CookieConsentStatus.DECLINED);
    expect(result.current.isBannerOpen).toBe(false);
    expect(localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)).toBe(CookieConsentStatus.DECLINED);
  });

  it('initializes from cross-domain cookie if localStorage is empty (simulating new subdomain)', () => {
    document.cookie = `${COOKIE_CONSENT_STORAGE_KEY}=${CookieConsentStatus.ACCEPTED}; path=/`;

    const { result } = renderHook(() => useCookieConsent());

    expect(result.current.status).toBe(CookieConsentStatus.ACCEPTED);
    expect(result.current.isBannerOpen).toBe(false);
    expect(localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)).toBe(CookieConsentStatus.ACCEPTED);
  });

  it('initializes from URL query parameter, syncs to cookie and localStorage, and cleans URL', () => {
    const replaceStateSpy = vi.spyOn(window.history, 'replaceState');
    Object.defineProperty(window, 'location', {
      writable: true,
      value: {
        ...window.location,
        pathname: '/sessions',
        search: '?consent=declined&tab=history',
        hash: '',
      },
    });

    const { result } = renderHook(() => useCookieConsent());

    expect(result.current.status).toBe(CookieConsentStatus.DECLINED);
    expect(result.current.isBannerOpen).toBe(false);
    expect(localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)).toBe(CookieConsentStatus.DECLINED);
    expect(replaceStateSpy).toHaveBeenCalledWith({}, '', '/sessions?tab=history');
  });
});
