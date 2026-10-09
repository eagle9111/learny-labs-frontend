export const GOOGLE_CALLBACK_PATH = '/api/auth/google/callback';

export function needsGoogleRedirect(browser: Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'>): boolean {
  return /iPad|iPhone|iPod/.test(browser.userAgent) ||
    (browser.platform === 'MacIntel' && browser.maxTouchPoints > 1);
}
