import { showAlert } from '@/core/shared/alert';

export { showAlert };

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

export class ApiError extends Error {
  status: number;
  url: string;
  data: any;
  response?: { status: number; data: any };

  constructor(message: string, status: number, url: string, data?: any) {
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

const onRefreshComplete = (success: boolean) => {
  refreshSubscribers.forEach((cb) => cb(success));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (cb: (success: boolean) => void) => {
  refreshSubscribers.push(cb);
};

const uploadRequestWithXHR = async <T,>(
  method: string,
  url: string,
  body: any,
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

    // Set default headers if not provided
    if (!config.headers || !Object.keys(config.headers).some(k => k.toLowerCase() === 'ngrok-skip-browser-warning')) {
      xhr.setRequestHeader('ngrok-skip-browser-warning', 'true');
    }
    // CSRF protection header
    xhr.setRequestHeader('X-Requested-With', 'XMLHttpRequest');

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
      
      let parsedData: any = null;
      try {
        parsedData = JSON.parse(responseText);
      } catch {
        parsedData = responseText;
      }

      if (responseStatus >= 200 && responseStatus < 300) {
        resolve(parsedData as T);
        return;
      }

      let errorMessage = `HTTP Request failed with status ${responseStatus}`;
      if (parsedData?.error) {
        errorMessage = typeof parsedData.error === 'object' ? JSON.stringify(parsedData.error) : String(parsedData.error);
      } else if (parsedData?.detail) {
        if (typeof parsedData.detail === 'string') {
          errorMessage = parsedData.detail;
        } else if (Array.isArray(parsedData.detail)) {
          errorMessage = parsedData.detail
            .map((m: any) => (typeof m === 'object' && m !== null ? m.msg || JSON.stringify(m) : String(m)))
            .join(', ');
        } else if (typeof parsedData.detail === 'object' && parsedData.detail !== null) {
          errorMessage = (parsedData.detail as any).msg || JSON.stringify(parsedData.detail);
        } else {
          errorMessage = String(parsedData.detail);
        }
      } else if (responseText) {
        errorMessage = responseText;
      }

      const apiError = new ApiError(errorMessage, responseStatus, url, parsedData);

      // Handle 401 refresh token logic in upload request
      if (responseStatus === 401 && !isRetry && url !== '/auth/refresh' && !url.endsWith('/auth/refresh')) {
        const hasLoggedInCookie = typeof document !== 'undefined' && document.cookie.includes('logged_in=true');
        if (!hasLoggedInCookie) {
          if (typeof document !== 'undefined') {
            document.cookie = 'logged_in=; Max-Age=0; path=/;';
          }
          if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
            showAlert.error('Session expired. Please log in again.');
            window.location.href = '/login';
          }
          reject(apiError);
          return;
        }

        if (isRefreshing) {
          addRefreshSubscriber((success) => {
            if (success) {
              uploadRequestWithXHR<T>(method, url, body, config, true).then(resolve, reject);
            } else {
              reject(apiError);
            }
          });
          return;
        }

        isRefreshing = true;
        try {
          await postRequest('/auth/refresh', {});
          onRefreshComplete(true);
          isRefreshing = false;
          uploadRequestWithXHR<T>(method, url, body, config, true).then(resolve, reject);
        } catch (refreshError) {
          onRefreshComplete(false);
          isRefreshing = false;
          if (typeof document !== 'undefined') {
            document.cookie = 'logged_in=; Max-Age=0; path=/;';
          }
          if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
            showAlert.error('Session expired. Please log in again.');
            window.location.href = '/login';
          }
          reject(refreshError);
        }
        return;
      }

      showAlert.error(errorMessage);
      reject(apiError);
    };

    xhr.onerror = () => {
      const error = new Error('Network Error');
      showAlert.error(error.message);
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

    xhr.send(body);
  });
};

const request = async <T,>(
  method: string,
  url: string,
  body?: any,
  config?: AxiosRequestConfig,
  isRetry = false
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

  // Set skip warning header for ngrok development
  if (!headers.has('ngrok-skip-browser-warning')) {
    headers.set('ngrok-skip-browser-warning', 'true');
  }

  // Attach admin bearer token for admin routes if present in localStorage
  if (typeof window !== 'undefined' && !headers.has('Authorization')) {
    const adminToken = localStorage.getItem('learny_admin_token');
    if (adminToken && (url.startsWith('/admin') || url.includes('/admin/'))) {
      headers.set('Authorization', `Bearer ${adminToken}`);
    }
  }

  // CSRF protection header
  headers.set('X-Requested-With', 'XMLHttpRequest');

  const fetchOptions: RequestInit = {
    method,
    headers,
    credentials: 'include',
    signal: config?.signal,
  };

  if (body !== undefined && body !== null) {
    fetchOptions.body = isFormData ? body : JSON.stringify(body);
  }

  try {
    const response = await fetch(fullUrl, fetchOptions);

    if (response.ok) {
      if (config?.responseType === 'blob') {
        return (await response.blob()) as unknown as T;
      }
      const text = await response.text();
      return text ? (JSON.parse(text) as T) : ({} as T);
    }

    // Handle non-ok response status
    let responseData: any = null;
    let errorMessage = `HTTP Request failed with status ${response.status}`;
    try {
      const text = await response.text();
      try {
        responseData = JSON.parse(text);
        if (responseData?.error) {
          errorMessage = typeof responseData.error === 'object' ? JSON.stringify(responseData.error) : String(responseData.error);
        } else if (responseData?.detail) {
          if (typeof responseData.detail === 'string') {
            errorMessage = responseData.detail;
          } else if (Array.isArray(responseData.detail)) {
            errorMessage = responseData.detail
              .map((m: any) => (typeof m === 'object' && m !== null ? m.msg || JSON.stringify(m) : String(m)))
              .join(', ');
          } else if (typeof responseData.detail === 'object' && responseData.detail !== null) {
            errorMessage = (responseData.detail as any).msg || JSON.stringify(responseData.detail);
          } else {
            errorMessage = String(responseData.detail);
          }
        }
      } catch {
        responseData = text;
        if (text) errorMessage = text;
      }
    } catch {
      // Ignored
    }

    const apiError = new ApiError(errorMessage, response.status, url, responseData);

    // Refresh token logic on 401
    if (response.status === 401 && !isRetry && url !== '/auth/refresh' && !url.endsWith('/auth/refresh')) {
      const hasLoggedInCookie = typeof document !== 'undefined' && document.cookie.includes('logged_in=true');
      
      if (!hasLoggedInCookie) {
        if (typeof document !== 'undefined') {
          document.cookie = 'logged_in=; Max-Age=0; path=/;';
        }
        if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
          showAlert.error('Session expired. Please log in again.');
          window.location.href = '/login';
        }
        throw apiError;
      }

      if (isRefreshing) {
        return new Promise<T>((resolve, reject) => {
          addRefreshSubscriber((success) => {
            if (success) {
              resolve(request<T>(method, url, body, config, true));
            } else {
              reject(apiError);
            }
          });
        });
      }

      isRefreshing = true;
      try {
        await postRequest('/auth/refresh', {});
        onRefreshComplete(true);
        isRefreshing = false;
        return request<T>(method, url, body, config, true);
      } catch (refreshError) {
        onRefreshComplete(false);
        isRefreshing = false;
        if (typeof document !== 'undefined') {
          document.cookie = 'logged_in=; Max-Age=0; path=/;';
        }
        if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
          showAlert.error('Session expired. Please log in again.');
          window.location.href = '/login';
        }
        throw refreshError;
      }
    }

    // Suppress global toast alerts for silent background auth endpoints on 401
    const isSilentAuthCheck =
      response.status === 401 &&
      (url === '/auth/refresh' ||
        url.endsWith('/auth/refresh') ||
        url === '/auth/me' ||
        url.endsWith('/auth/me') ||
        url === '/admin/auth/me' ||
        url.endsWith('/admin/auth/me') ||
        url === '/auth/token-budget' ||
        url.endsWith('/auth/token-budget'));

    if (!isSilentAuthCheck) {
      showAlert.error(errorMessage);
    }
    throw apiError;

  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }
    // If it's a network error or abort, handle it
    const isAborted = error.name === 'AbortError';
    if (!isAborted) {
      showAlert.error(error.message || 'An unexpected error occurred.');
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
  const response = await fetch(fullUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: data ? JSON.stringify(data) : undefined,
    credentials: 'include',
    signal,
  });

  if (response.status === 401 && !isRetry) {
    const hasLoggedInCookie = typeof document !== 'undefined' && document.cookie.includes('logged_in=true');
    if (!hasLoggedInCookie) {
      if (typeof document !== 'undefined') {
        document.cookie = 'logged_in=; Max-Age=0; path=/;';
      }
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        showAlert.error('Session expired. Please log in again.');
        window.location.href = '/login';
      }
      throw new Error(`HTTP stream request failed with status: 401`);
    }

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
    try {
      await postRequest('/auth/refresh', {});
      onRefreshComplete(true);
      isRefreshing = false;
      return postStreamRequest(url, data, signal, true);
    } catch (refreshError) {
      onRefreshComplete(false);
      isRefreshing = false;
      if (typeof document !== 'undefined') {
        document.cookie = 'logged_in=; Max-Age=0; path=/;';
      }
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        showAlert.error('Session expired. Please log in again.');
        window.location.href = '/login';
      }
      throw refreshError;
    }
  }

  if (!response.ok) {
    const err = new Error(`HTTP stream request failed with status: ${response.status}`);
    (err as any).status = response.status;
    throw err;
  }
  
  return response;
};
