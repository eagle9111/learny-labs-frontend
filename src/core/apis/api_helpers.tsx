import { showAlert } from '@/core/shared/alert';
import { clearCookie, setLoginCookie } from '@/core/utils/cookieUtils';
import { userTokenStorage } from '@/core/utils/tokenStorage';
import { isRawNetworkError, sanitizeUserErrorMessage } from '@/core/utils/errorUtils';

export { showAlert, isRawNetworkError, sanitizeUserErrorMessage };

let rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

// Sanitize URL to handle potential formatting issues
if (rawApiUrl) {
  rawApiUrl = rawApiUrl.trim();
  if (rawApiUrl.startsWith('http:') && !rawApiUrl.startsWith('http://')) {
    rawApiUrl = 'http://' + rawApiUrl.substring(5);
  } else if (rawApiUrl.startsWith('https:') && !rawApiUrl.startsWith('https://')) {
    rawApiUrl = 'https://' + rawApiUrl.substring(6);
  } else if (!rawApiUrl.startsWith('http://') && !rawApiUrl.startsWith('https://') && !rawApiUrl.startsWith('/')) {
    rawApiUrl = 'https://' + rawApiUrl;
  }
}

const API_URL = rawApiUrl.replace(/\/+$/, '');

export const formatApiUrl = (url: string): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  let cleanUrl = url.startsWith('/') ? url : `/${url}`;
  if (API_URL.endsWith('/api/v1') && cleanUrl.startsWith('/api/v1/')) {
    cleanUrl = cleanUrl.substring(7);
  } else if (API_URL.endsWith('/api/v1') && cleanUrl === '/api/v1') {
    cleanUrl = '';
  }
  return `${API_URL}${cleanUrl}`;
};

export interface AxiosProgressEvent {
  loaded: number;
  total: number;
  lengthComputable: boolean;
  estimated?: number;
  rate?: number;
}

export interface AxiosRequestConfig {
  headers?: Record<string, string>;
  responseType?: 'blob' | 'json' | 'text';
  onUploadProgress?: (progressEvent: AxiosProgressEvent) => void;
  signal?: AbortSignal;
}

export interface ApiErrorDetailObject {
  msg?: string;
  [key: string]: unknown;
}

export class ApiError extends Error {
  status: number;
  url: string;
  data?: unknown;
  response?: { status: number; data?: unknown };

  constructor(message: string, status: number, url: string, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.url = url;
    this.data = data;
    this.response = { status, data };
  }
}

let isRefreshing = false;
let refreshSubscribers: ((success: boolean) => void)[] = [];
let isLoggingOut = false;

export const setLoggingOut = (status: boolean): void => {
  isLoggingOut = status;
};

export const isUserLoggingOut = (): boolean => {
  return isLoggingOut;
};

const onRefreshComplete = (success: boolean) => {
  refreshSubscribers.forEach((cb) => cb(success));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (cb: (success: boolean) => void) => {
  refreshSubscribers.push(cb);
};

const isPublicPath = (pathname: string): boolean => {
  return (
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/admin/login' ||
    pathname === '/privacy' ||
    pathname === '/terms'
  );
};

const extractDetailMessage = (data: unknown, fallback: string): string => {
  if (!data || typeof data !== 'object') {
    return fallback;
  }

  const record = data as Record<string, unknown>;
  if (record.error) {
    return typeof record.error === 'object' ? JSON.stringify(record.error) : String(record.error);
  }

  if (record.detail) {
    if (typeof record.detail === 'string') {
      return record.detail;
    }
    if (Array.isArray(record.detail)) {
      return record.detail
        .map((item: unknown) => {
          if (typeof item === 'object' && item !== null) {
            const errObj = item as ApiErrorDetailObject;
            return errObj.msg || JSON.stringify(errObj);
          }
          return String(item);
        })
        .join(', ');
    }
    if (typeof record.detail === 'object' && record.detail !== null) {
      const errObj = record.detail as ApiErrorDetailObject;
      return errObj.msg || JSON.stringify(errObj);
    }
    return String(record.detail);
  }

  return fallback;
};

const getAuthRedirectUrl = (isAdmin = false): string => {
  if (typeof window === 'undefined') return isAdmin ? '/admin/login' : '/login';
  const hostname = window.location.hostname;
  const port = window.location.port ? `:${window.location.port}` : '';
  if (isAdmin) {
    if (hostname.includes('localhost') && !hostname.startsWith('admin.')) {
      return `${window.location.protocol}//admin.${hostname.replace(/^(workspace|www)\./, '')}${port}/admin/login`;
    }
    if (hostname.includes('learny-labs.com') && !hostname.startsWith('admin.')) {
      return 'https://admin.learny-labs.com/admin/login';
    }
    return '/admin/login';
  }
  return '/login';
};

/** URLs that should never trigger the 401 refresh+redirect cycle (handled by auth store) */
const isSilentAuthEndpoint = (url: string): boolean => {
  return (
    url === '/auth/me' ||
    url.endsWith('/auth/me') ||
    url === '/admin/auth/me' ||
    url.endsWith('/admin/auth/me')
  );
};

/** URLs that should NEVER trigger 401 token refresh (login, register, logout, password recovery, verification) */
const isAuthAttemptEndpoint = (url: string): boolean => {
  return (
    url.includes('/login') ||
    url.includes('/register') ||
    url.includes('/logout') ||
    url.includes('/refresh') ||
    url.includes('/forgot-password') ||
    url.includes('/send-verification-code') ||
    url.includes('/verify-email') ||
    url.includes('/change-password') ||
    isSilentAuthEndpoint(url)
  );
};

/**
 * Background polling endpoints that should silently swallow 401 and network errors
 * instead of showing alert toasts to the user.
 */
const SILENT_BACKGROUND_ENDPOINTS: ReadonlySet<string> = new Set([
  '/auth/token-budget',
  '/auth/notifications/unread-count',
  '/auth/refresh',
  '/admin/auth/refresh',
]);

export const isSilentBackgroundEndpoint = (url: string): boolean =>
  Array.from(SILENT_BACKGROUND_ENDPOINTS).some(
    (endpoint) => url === endpoint || url.endsWith(endpoint)
  );


const uploadRequestWithXHR = async <T,>(
  method: string,
  url: string,
  body: unknown,
  config: AxiosRequestConfig,
  isRetry = false
): Promise<T> => {
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.withCredentials = true;

    // Set custom headers
    if (config.headers) {
      Object.entries(config.headers).forEach(([key, value]) => {
        // If content-type is multipart/form-data, let browser set the boundary (do not set Content-Type header)
        if (key.toLowerCase() === 'content-type' && value.toLowerCase() === 'multipart/form-data') {
          return;
        }
        xhr.setRequestHeader(key, value);
      });
    }

    // CSRF protection header
    xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');
    
    // Ngrok free tier bypass header
    xhr.setRequestHeader('ngrok-skip-browser-warning', '69420');

    // Attach user or admin auth Bearer token if not explicitly provided
    const isXhrAdmin = url.startsWith('/admin') || url.includes('/admin/');
    if (!config?.headers?.['Authorization'] && !config?.headers?.['authorization']) {
      const token = isXhrAdmin && typeof window !== 'undefined'
        ? localStorage.getItem('learny_admin_token')
        : userTokenStorage.get();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }
    }

    if (config.onUploadProgress && xhr.upload) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          config.onUploadProgress!({
            loaded: event.loaded,
            total: event.total,
            lengthComputable: event.lengthComputable,
          });
        }
      };
    }

    xhr.onload = async () => {
      const responseStatus = xhr.status;
      const responseText = xhr.responseText;
      
      let parsedData: unknown = null;
      try {
        parsedData = JSON.parse(responseText);
      } catch {
        parsedData = responseText;
      }

      if (responseStatus >= 200 && responseStatus < 300) {
        resolve(parsedData as T);
        return;
      }

      const errorMessage = extractDetailMessage(parsedData, responseText || `HTTP Request failed with status ${responseStatus}`);
      const apiError = new ApiError(errorMessage, responseStatus, url, parsedData);



      // Handle 401 refresh token logic in upload request
      if (responseStatus === 401 && !isRetry && !isUserLoggingOut() && !isAuthAttemptEndpoint(url)) {
        const isAdmin = url.startsWith('/admin') || url.includes('/admin/');

        if (isRefreshing) {
          addRefreshSubscriber((success) => {
            if (success) {
              const freshToken = isAdmin
                ? (typeof window !== 'undefined' ? localStorage.getItem('learny_admin_token') : null)
                : userTokenStorage.get();
              const nextConfig: AxiosRequestConfig = {
                ...(config || {}),
                headers: { ...(config?.headers || {}), ...(freshToken ? { Authorization: `Bearer ${freshToken}` } : {}) },
              };
              uploadRequestWithXHR<T>(method, url, body, nextConfig, true).then(resolve, reject);
            } else {
              reject(apiError);
            }
          });
          return;
        }

        isRefreshing = true;
        try {
          const refreshEndpoint = isAdmin ? '/admin/auth/refresh' : '/auth/refresh';
          const userRefreshToken = userTokenStorage.getRefreshToken();
          const refreshBody = isAdmin 
            ? { refresh_token: (typeof window !== 'undefined' ? localStorage.getItem('learny_admin_refresh_token') : null) || undefined } 
            : { refresh_token: userRefreshToken || undefined };
          const refreshRes = await postRequest<{ access_token?: string; refresh_token?: string }>(refreshEndpoint, refreshBody);
          if (isAdmin && refreshRes?.access_token) {
            if (typeof window !== 'undefined') {
              localStorage.setItem('learny_admin_token', refreshRes.access_token);
              if (refreshRes.refresh_token) {
                localStorage.setItem('learny_admin_refresh_token', refreshRes.refresh_token);
              }
            }
            setLoginCookie('admin_logged_in');
          } else if (!isAdmin && refreshRes?.access_token) {
            userTokenStorage.set(refreshRes.access_token, refreshRes.refresh_token || userRefreshToken || undefined);
            setLoginCookie('logged_in');
          }
          onRefreshComplete(true);
          isRefreshing = false;

          const freshToken = isAdmin
            ? (typeof window !== 'undefined' ? localStorage.getItem('learny_admin_token') : null)
            : userTokenStorage.get();
          const nextConfig: AxiosRequestConfig = {
            ...(config || {}),
            headers: { ...(config?.headers || {}), ...(freshToken ? { Authorization: `Bearer ${freshToken}` } : {}) },
          };
          uploadRequestWithXHR<T>(method, url, body, nextConfig, true).then(resolve, reject);
        } catch (refreshError) {
          onRefreshComplete(false);
          isRefreshing = false;
          clearCookie(isAdmin ? 'admin_logged_in' : 'logged_in');
          if (typeof window !== 'undefined' && !isPublicPath(window.location.pathname) && !isUserLoggingOut()) {
            showAlert.error('Session expired. Please log in again.');
            window.location.href = getAuthRedirectUrl(isAdmin);
          }
          reject(refreshError);
        }
        return;
      }

      if (!isUserLoggingOut() && !isSilentBackgroundEndpoint(url)) {
        showAlert.error(sanitizeUserErrorMessage(errorMessage));
      }
      reject(apiError);
    };

    xhr.onerror = () => {
      const error = new Error('Unable to reach the server. Please check your internet connection and try again.');
      if (!isSilentBackgroundEndpoint(url) && !isUserLoggingOut()) {
        showAlert.error(error.message);
      }
      reject(error);
    };

    xhr.onabort = () => {
      reject(new Error('Request aborted'));
    };

    if (config.signal) {
      config.signal.addEventListener('abort', () => {
        xhr.abort();
      });
    }

    xhr.send(body as XMLHttpRequestBodyInit | null);
  });
};

const request = async <T,>(
  method: string,
  url: string,
  body?: unknown,
  config?: AxiosRequestConfig,
  isRetry = false,
  retryCount = 0
): Promise<T> => {
  const fullUrl = formatApiUrl(url);

  // If onUploadProgress is specified, route through our XMLHttpRequest helper
  if (config?.onUploadProgress) {
    return uploadRequestWithXHR<T>(method, fullUrl, body, config, isRetry);
  }

  const headers = new Headers(config?.headers || {});

  // Set default Content-Type to JSON only if not already specified and body is not FormData
  const isFormData = body instanceof FormData;
  if (!headers.has('Content-Type') && !isFormData) {
    headers.set('Content-Type', 'application/json');
  } else if (isFormData) {
    // CRITICAL: DO NOT set Content-Type header for FormData, let browser set the boundary!
    headers.delete('Content-Type');
  }

  // CSRF protection header
  headers.set('X-Requested-With', 'XMLHttpRequest');
  
  // Ngrok free tier bypass header
  headers.set('ngrok-skip-browser-warning', '69420');

  // Attach user or admin auth Bearer token if not explicitly provided or on retry
  const isReqAdmin = url.startsWith('/admin') || url.includes('/admin/');
  const isRefreshEndpoint = url === '/auth/refresh' || url.endsWith('/auth/refresh') || url === '/admin/auth/refresh' || url.endsWith('/admin/auth/refresh');
  if (!isRefreshEndpoint) {
    let token: string | null = null;
    if (isReqAdmin && typeof window !== 'undefined') {
      token = localStorage.getItem('learny_admin_token');
    } else {
      token = userTokenStorage.get();
    }
    if (token && (!headers.has('Authorization') || isRetry)) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const fetchOptions: RequestInit = {
    method,
    headers,
    credentials: 'include',
    signal: config?.signal,
  };

  if (body !== undefined && body !== null) {
    fetchOptions.body = isFormData ? (body as FormData) : JSON.stringify(body);
  }

  try {
    const response = await fetch(fullUrl, fetchOptions);

    if (response.ok) {
      if (config?.responseType === 'blob') {
        return (await response.blob()) as unknown as T;
      }
      const text = await response.text();
      if (!text) {
        return {} as T;
      }
      try {
        return JSON.parse(text) as T;
      } catch {
        return text as unknown as T;
      }
    }

    // Handle non-ok response status
    let responseData: unknown = null;
    let errorMessage = `HTTP Request failed with status ${response.status}`;
    try {
      const text = await response.text();
      try {
        responseData = JSON.parse(text);
        errorMessage = extractDetailMessage(responseData, text || errorMessage);
      } catch {
        responseData = text;
        if (text) errorMessage = text;
      }
    } catch {
      // Ignored
    }

    const apiError = new ApiError(errorMessage, response.status, url, responseData);

    // Refresh token logic on 401 (skip login, registration, recovery endpoints, or when logging out)
    if (
      response.status === 401 &&
      !isRetry &&
      !isUserLoggingOut() &&
      !isAuthAttemptEndpoint(url)
    ) {
      const isAdmin = url.startsWith('/admin') || url.includes('/admin/');

      if (isRefreshing) {
        return new Promise<T>((resolve, reject) => {
          addRefreshSubscriber((success) => {
            if (success) {
              const freshToken = isAdmin
                ? (typeof window !== 'undefined' ? localStorage.getItem('learny_admin_token') : null)
                : userTokenStorage.get();
              const nextConfig = config ? { ...config, headers: { ...(config.headers || {}), ...(freshToken ? { Authorization: `Bearer ${freshToken}` } : {}) } } : undefined;
              resolve(request<T>(method, url, body, nextConfig, true));
            } else {
              reject(apiError);
            }
          });
        });
      }

      isRefreshing = true;
      try {
        const refreshEndpoint = isAdmin ? '/admin/auth/refresh' : '/auth/refresh';
        const userRefreshToken = userTokenStorage.getRefreshToken();
        const refreshBody = isAdmin 
          ? { refresh_token: (typeof window !== 'undefined' ? localStorage.getItem('learny_admin_refresh_token') : null) || undefined } 
          : { refresh_token: userRefreshToken || undefined };
        const refreshRes = await postRequest<{ access_token?: string; refresh_token?: string }>(refreshEndpoint, refreshBody);
        if (isAdmin && refreshRes?.access_token) {
          if (typeof window !== 'undefined') {
            localStorage.setItem('learny_admin_token', refreshRes.access_token);
            if (refreshRes.refresh_token) {
              localStorage.setItem('learny_admin_refresh_token', refreshRes.refresh_token);
            }
          }
          setLoginCookie('admin_logged_in');
        } else if (!isAdmin && refreshRes?.access_token) {
          userTokenStorage.set(refreshRes.access_token, refreshRes.refresh_token || userRefreshToken || undefined);
          setLoginCookie('logged_in');
        }
        onRefreshComplete(true);
        isRefreshing = false;

        const freshToken = isAdmin
          ? (typeof window !== 'undefined' ? localStorage.getItem('learny_admin_token') : null)
          : userTokenStorage.get();
        const nextConfig = config ? { ...config, headers: { ...(config.headers || {}), ...(freshToken ? { Authorization: `Bearer ${freshToken}` } : {}) } } : undefined;
        return request<T>(method, url, body, nextConfig, true);
      } catch (refreshError) {
        onRefreshComplete(false);
        isRefreshing = false;
        if (isAdmin) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('learny_admin_token');
            localStorage.removeItem('learny_admin_refresh_token');
          }
          clearCookie('admin_logged_in');
        } else {
          userTokenStorage.remove();
          clearCookie('logged_in');
        }
        if (typeof window !== 'undefined' && !isPublicPath(window.location.pathname) && !isUserLoggingOut()) {
          const redirectUrl = getAuthRedirectUrl(isAdmin);
          showAlert.error('Session expired. Please log in again.');
          window.location.href = redirectUrl;
        }
        throw refreshError;
      }
    }

    // Suppress global toast alerts for silent background endpoints, auth attempt endpoints, or during logout
    const isSilentAuthCheck = isUserLoggingOut() || isAuthAttemptEndpoint(url) || isSilentBackgroundEndpoint(url);

    if (!isSilentAuthCheck) {
      showAlert.error(sanitizeUserErrorMessage(errorMessage));
    }
    throw apiError;

  } catch (error: unknown) {
    if (error instanceof ApiError) {
      throw error;
    }
    const errObj = error as { name?: string; message?: string };
    const isAborted = errObj?.name === 'AbortError';

    // Auto-retry transient network errors (server reload, connection drop, cold start)
    if (!isAborted && isRawNetworkError(errObj?.message) && retryCount < 2) {
      const backoffMs = (retryCount + 1) * 350;
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
      return request<T>(method, url, body, config, isRetry, retryCount + 1);
    }

    const isSilentAuthCheck = isUserLoggingOut() || isAuthAttemptEndpoint(url) || isSilentBackgroundEndpoint(url);
    const friendlyMessage = sanitizeUserErrorMessage(errObj?.message);
    if (!isAborted && !isSilentAuthCheck) {
      showAlert.error(friendlyMessage);
    }

    if (isRawNetworkError(errObj?.message)) {
      throw new ApiError(friendlyMessage, 0, url);
    }

    throw error;
  }
};

// Standardized API Helpers
export const getRequest = async <T,>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  return request<T>('GET', url, undefined, config);
};

export const postRequest = async <T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T> => {
  return request<T>('POST', url, data, config);
};

export const putRequest = async <T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T> => {
  return request<T>('PUT', url, data, config);
};

export const patchRequest = async <T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T> => {
  return request<T>('PATCH', url, data, config);
};

export const deleteRequest = async <T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T> => {
  return request<T>('DELETE', url, data, config);
};

export const postStreamRequest = async (url: string, data?: unknown, signal?: AbortSignal, isRetry = false): Promise<Response> => {
  const fullUrl = formatApiUrl(url);
  const headers = new Headers({
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  });

  const token = userTokenStorage.get();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(fullUrl, {
      method: 'POST',
      headers,
      body: data ? JSON.stringify(data) : undefined,
      credentials: 'include',
      signal,
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw err;
    }
    const rawMsg = err instanceof Error ? err.message : String(err);
    const cleanMsg = isRawNetworkError(rawMsg)
      ? 'Connection to AI Tutor temporarily interrupted. Please check your internet connection and try again.'
      : rawMsg;
    const streamErr = new Error(cleanMsg) as Error & { isNetworkError?: boolean };
    streamErr.isNetworkError = isRawNetworkError(rawMsg);
    throw streamErr;
  }

  if (response.status === 401 && !isRetry && !isAuthAttemptEndpoint(url)) {
    if (isRefreshing) {
      return new Promise<Response>((resolve, reject) => {
        addRefreshSubscriber((success) => {
          if (success) {
            resolve(postStreamRequest(url, data, signal, true));
          } else {
            reject(new Error(`HTTP stream request failed with status: 401`));
          }
        });
      });
    }

    isRefreshing = true;
    const userRefreshToken = userTokenStorage.getRefreshToken();
    try {
      const refreshRes = await postRequest<{ access_token?: string; refresh_token?: string }>('/auth/refresh', {
        refresh_token: userRefreshToken || undefined,
      });
      if (refreshRes?.access_token) {
        userTokenStorage.set(refreshRes.access_token, refreshRes.refresh_token || userRefreshToken || undefined);
      }
      onRefreshComplete(true);
      isRefreshing = false;
      return postStreamRequest(url, data, signal, true);
    } catch (refreshError) {
      onRefreshComplete(false);
      isRefreshing = false;
      userTokenStorage.remove();
      clearCookie('logged_in');
      if (typeof window !== 'undefined' && !isPublicPath(window.location.pathname) && !isUserLoggingOut()) {
        showAlert.error('Session expired. Please log in again.');
        window.location.href = getAuthRedirectUrl(false);
      }
      throw refreshError;
    }
  }

  if (!response.ok) {
    const err = new Error(`HTTP stream request failed with status: ${response.status}`) as Error & { status: number };
    err.status = response.status;
    throw err;
  }
  
  return response;
};
