type AnalyticsWindow = Window & { gtag?: (...args: unknown[]) => void };
export function trackLandingEvent(event: string, details: Record<string, string | number> = {}) {
  if (typeof window === 'undefined') return;
  const consent = document.cookie.match(/(?:^|; )learny_cookie_consent=([^;]*)/)?.[1];
  if (consent !== 'accepted') return;
  (window as AnalyticsWindow).gtag?.('event', event, details);
}
