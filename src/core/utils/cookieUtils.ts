/**
 * Returns the cookie domain string for clearing cookies.
 * Must match the domain used by the backend when setting cookies.
 */
const getCookieDomain = (): string => {
  if (typeof window === 'undefined') return '';
  const hostname = window.location.hostname;
  // In production, use the root domain
  if (hostname.includes('learny-labs.com')) return 'learny-labs.com';
  return '';
};

/**
 * Clears a cookie by name, matching the domain the backend uses.
 * Without the correct domain, the browser won't clear subdomain-scoped cookies.
 */
export const clearCookie = (name: string): void => {
  if (typeof document === 'undefined') return;
  const domain = getCookieDomain();
  const domainPart = domain ? `; Domain=${domain}` : '';
  document.cookie = `${name}=; path=/${domainPart}; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
  document.cookie = `${name}=; path=/${domainPart}; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure`;
  // Also try without domain in case cookie was set without one
  document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax`;
};

/**
 * Sets a persistent session indicator cookie (e.g. logged_in=true or admin_logged_in=true)
 */
export const setLoginCookie = (name: string = 'logged_in', maxAge: number = 2592000): void => {
  if (typeof document === 'undefined') return;
  const domain = getCookieDomain();
  const domainPart = domain ? `; Domain=${domain}` : '';
  document.cookie = `${name}=true; path=/${domainPart}; max-age=${maxAge}; SameSite=Lax`;
};
