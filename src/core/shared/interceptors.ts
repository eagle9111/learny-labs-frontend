import { AxiosInstance } from 'axios';
import { showAlert } from '@/core/shared/alert';

let isRefreshing = false;
let refreshSubscribers: ((success: boolean) => void)[] = [];

const onRefreshComplete = (success: boolean) => {
  refreshSubscribers.forEach((cb) => cb(success));
  refreshSubscribers = [];
};

export const setupInterceptors = (apiClient: AxiosInstance) => {
  apiClient.interceptors.response.use(
    (response) => {
      return response;
    },
    async (error) => {
      const originalRequest = error.config;
      
      if (error.response?.status === 401 && !originalRequest._retry && originalRequest.url !== '/auth/refresh') {
        const hasLoggedInCookie = typeof document !== 'undefined' && document.cookie.includes('logged_in=true');
        
        if (!hasLoggedInCookie) {
          if (typeof document !== 'undefined') {
            document.cookie = 'logged_in=; Max-Age=0; path=/;';
          }
          if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
            showAlert.error('Session expired. Please log in again.');
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }

        originalRequest._retry = true;

        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            refreshSubscribers.push((success: boolean) => {
              if (success) {
                resolve(apiClient(originalRequest));
              } else {
                reject(error);
              }
            });
          });
        }

        isRefreshing = true;
        try {
          await apiClient.post('/auth/refresh');
          onRefreshComplete(true);
          return apiClient(originalRequest);
        } catch (refreshError) {
          onRefreshComplete(false);
          if (typeof document !== 'undefined') {
            document.cookie = 'logged_in=; Max-Age=0; path=/;';
          }
          if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
            showAlert.error('Session expired. Please log in again.');
            window.location.href = '/login';
          }
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }
      
      // Global error handling for other endpoints
      const responseData = error.response?.data;
      if (responseData?.error) {
        let msg = responseData.error;
        if (typeof msg === 'object') msg = JSON.stringify(msg);
        showAlert.error(msg);
      } else if (responseData?.detail) {
        let msg = responseData.detail;
        if (Array.isArray(msg)) msg = msg.map((m: { msg?: string }) => m.msg || JSON.stringify(m)).join(', ');
        showAlert.error(msg);
      } else if (error.message) {
        showAlert.error(error.message);
      } else {
        showAlert.error('An unexpected error occurred.');
      }

      return Promise.reject(error);
    }
  );
};
