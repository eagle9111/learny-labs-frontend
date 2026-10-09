import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { renderHook, waitFor } from '@testing-library/react';
import { useGoogleRedirect } from '../useGoogleRedirect';
import { GET, POST } from '@/app/api/auth/google/callback/route';
import { needsGoogleRedirect } from '../../utils/google-sign-in';

const url = 'https://workspace.learny-labs.com/api/auth/google/callback';
function callback(body: Record<string, string>, cookie = '') {
  return new NextRequest(url, {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: cookie },
    body: new URLSearchParams(body),
  });
}
afterEach(() => { vi.unstubAllGlobals(); window.history.replaceState({}, '', '/'); });

describe('Google redirect callback', () => {
  it('rejects missing or mismatched double-submit CSRF tokens', async () => {
    for (const request of [callback({ credential: 'id-token' }), callback({ credential: 'id-token', g_csrf_token: 'wrong' }, 'g_csrf_token=expected')]) {
      const response = await POST(request);
      expect(response.headers.get('location')).toBe('https://workspace.learny-labs.com/login?google=error');
      expect(response.cookies.get('learny_google_redirect')).toBeUndefined();
    }
  });
  it('keeps credentials out of redirect URLs and in a short-lived HttpOnly cookie', async () => {
    const response = await POST(callback({ credential: 'id-token', g_csrf_token: 'csrf' }, 'g_csrf_token=csrf'));
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe('https://workspace.learny-labs.com/login?google=complete');
    expect(response.cookies.get('learny_google_redirect')).toMatchObject({ value: 'id-token', httpOnly: true, secure: true, maxAge: 60, path: '/api/auth/google/callback' });
    expect(response.headers.get('cache-control')).toBe('no-store');
  });
  it('rejects cross-site credential reads', async () => {
    expect((await GET(new NextRequest(url, { headers: { 'sec-fetch-site': 'cross-site', Cookie: 'learny_google_redirect=id-token' } }))).status).toBe(403);
  });
  it('consumes the credential without caching it', async () => {
    const response = await GET(new NextRequest(url, { headers: { 'sec-fetch-site': 'same-origin', Cookie: 'learny_google_redirect=id-token' } }));
    expect(await response.json()).toEqual({ credential: 'id-token' });
    expect(response.cookies.get('learny_google_redirect')?.maxAge).toBe(0);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect((await GET(new NextRequest(url, { headers: { 'sec-fetch-site': 'same-origin' } }))).status).toBe(401);
  });
  it('selects redirect for iPhones and iPads using desktop browser identification', () => {
    expect(needsGoogleRedirect({ userAgent: 'iPhone', platform: 'iPhone', maxTouchPoints: 5 })).toBe(true);
    expect(needsGoogleRedirect({ userAgent: 'Macintosh', platform: 'MacIntel', maxTouchPoints: 5 })).toBe(true);
    expect(needsGoogleRedirect({ userAgent: 'Macintosh', platform: 'MacIntel', maxTouchPoints: 0 })).toBe(false);
    expect(needsGoogleRedirect({ userAgent: 'Android', platform: 'Linux', maxTouchPoints: 5 })).toBe(false);
  });
});


describe('Google redirect return flow', () => {
  it('exchanges the returned credential once and clears the URL marker', async () => {
    window.history.replaceState({}, '', '/login?google=complete');
    const fetch = vi.fn(async () => Response.json({ credential: 'id-token' }));
    vi.stubGlobal('fetch', fetch);
    const onCredential = vi.fn(async () => {});
    const onError = vi.fn();
    const { rerender } = renderHook(() => useGoogleRedirect(onCredential, onError));
    await waitFor(() => expect(onCredential).toHaveBeenCalledWith({ credential: 'id-token' }));
    rerender();
    expect(fetch).toHaveBeenCalledOnce();
    expect(window.location.search).toBe('');
    expect(onError).not.toHaveBeenCalled();
  });
  it('reports an expired credential instead of continuing authentication', async () => {
    window.history.replaceState({}, '', '/login?google=complete');
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 401 })));
    const onCredential = vi.fn(async () => {});
    const onError = vi.fn();
    renderHook(() => useGoogleRedirect(onCredential, onError));
    await waitFor(() => expect(onError).toHaveBeenCalledOnce());
    expect(onCredential).not.toHaveBeenCalled();
  });
});
