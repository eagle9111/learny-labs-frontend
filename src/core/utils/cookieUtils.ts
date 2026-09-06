/**
 * Extracts the root domain from a given hostname for cross-subdomain cookies.
 * Examples:
 * - workspace.learny-labs.com -> learny-labs.com
 * - workspace.domain.com -> domain.com
 * - workspace.lvh.me -> lvh.me
 * - localhost / 127.0.0.1 -> '' (browsers reject domain cookies on localhost/IPs)
 */
export const extractRootDomain = (hostname: string): string => {
  if (process.env.NEXT_PUBLIC_COOKIE_DOMAIN) {
    return process.env.NEXT_PUBLIC_COOKIE_DOMAIN.replace(/^\./, '');
  }
  if (!hostname) return '';
  const cleanHost = hostname.split(':')[0].toLowerCase();

  // Browsers reject Domain=localhost, Domain=127.0.0.1, or public suffixes like vercel.app
  if (
    cleanHost === 'localhost' ||
    cleanHost.endsWith('.localhost') ||
    cleanHost.endsWith('.vercel.app') ||
    cleanHost.includes('ngrok') ||
    /^(\d{1,3}\.){3}\d{1,3}$/.test(cleanHost) ||
    cleanHost === '[::1]'
  ) {
    return '';
  }

  const parts = cleanHost.split('.');
  if (parts.length <= 1) return '';
  if (parts.length === 2) return cleanHost;

  // Handle common two-part TLDs (e.g. .co.uk, .com.br, .org.uk, .edu.eg)
  const secondLevelTlds = new Set(['co', 'com', 'org', 'net', 'edu', 'gov', 'ac']);
  if (parts.length >= 3 && secondLevelTlds.has(parts[parts.length - 2])) {
    return parts.slice(-3).join('.');
  }

  return parts.slice(-2).join('.');
};

/**
 * Returns the cookie domain string for cross-subdomain cookies.
 */
export const getCookieDomain = (): string => {
  if (typeof window === 'undefined') return '';
  return extractRootDomain(window.location.hostname);
};

/**
 * Reads a cookie value by name.
 */
export const getCookie = (name: string): string | null => {
  if (typeof document === 'undefined') return null;
  const escapedName = encodeURIComponent(name).replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
  const match = document.cookie.match(new RegExp('(?:^|; )' + escapedName + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
};

/**
 * Sets a cookie across all subdomains on the root domain.
 */
export const setCookie = (
  name: string,
  value: string,
  maxAge: number = 2592000
): void => {
  if (typeof document === 'undefined') return;
  const domain = getCookieDomain();
  const domainPart = domain ? `; Domain=${domain}` : '';
  const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const securePart = isSecure ? '; Secure' : '';
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax${domainPart}${securePart}`;
};

/**
 * Clears a cookie by name across root domain, dot-prefixed domain, current host, and various path scopes.
 */
export const clearCookie = (name: string): void => {
  if (typeof document === 'undefined') return;
  const domain = getCookieDomain();
  const encodedName = encodeURIComponent(name);
  const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';

  const domainVariations: (string | null)[] = [null];
  if (domain) {
    const cleanDomain = domain.replace(/^\./, '');
    domainVariations.push(cleanDomain);
    domainVariations.push(`.${cleanDomain}`);
  }

  const paths = ['/', ''];
  const secureOptions = isSecure ? [true, false] : [false];

  for (const d of domainVariations) {
    for (const p of paths) {
      for (const sec of secureOptions) {
        const dPart = d ? `; Domain=${d}` : '';
        const pPart = p ? `; path=${p}` : '';
        const sPart = sec ? '; Secure' : '';
        document.cookie = `${encodedName}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; max-age=0; SameSite=Lax${dPart}${pPart}${sPart}`;
      }
    }
  }
};

/**
 * Completely purges all user and admin auth-related cookies.
 */
export const clearAllAuthCookies = (): void => {
  const authCookieNames = [
    'logged_in',
    'admin_logged_in',
    'learny_access_token',
    'learny_refresh_token',
    'access_token',
    'refresh_token',
    'learny_admin_token',
    'learny_admin_refresh_token',
    'token_type',
  ];
  authCookieNames.forEach((name) => clearCookie(name));
};

/**
 * Sets a persistent session indicator cookie (e.g. logged_in=true or admin_logged_in=true)
 */
export const setLoginCookie = (name: string = 'logged_in', maxAge: number = 2592000): void => {
  setCookie(name, 'true', maxAge);
};

/**
 * Resolves the full URL to the main apex domain /login page from any subdomain.
 * Examples:
 * - workspace.localhost:3000 -> http://localhost:3000/login
 * - workspace.learny-labs.com -> https://learny-labs.com/login
 * - localhost:3000 -> /login
 */
export const getMainLoginUrl = (): string => {
  return '/login';
};

export const COOKIE_CONSENT_KEY = 'learny_cookie_consent';

/**
 * Appends the current cookie consent status as a query parameter when navigating
 * across domains/subdomains (especially critical on localhost where browsers prohibit
 * domain cookies, ensuring consent choice never re-appears).
 */
export const appendConsentParam = (url: string): string => {
  if (typeof window === 'undefined') return url;
  try {
    const consent = getCookie(COOKIE_CONSENT_KEY) || localStorage.getItem(COOKIE_CONSENT_KEY);
    if (consent && (consent === 'accepted' || consent === 'declined')) {
      const separator = url.includes('?') ? '&' : '?';
      return `${url}${separator}consent=${encodeURIComponent(consent)}`;
    }
  } catch {}
  return url;
};
