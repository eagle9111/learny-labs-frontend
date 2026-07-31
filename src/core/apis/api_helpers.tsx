import axios, { AxiosRequestConfig } from 'axios';
import { setupInterceptors } from '@/core/shared/interceptors';

let rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

// Sanitize URL to handle potential Vercel environment variable formatting typos (like missing "//" after the protocol)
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

const API_URL = rawApiUrl;

const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'ngrok-skip-browser-warning': 'true',
  },
});

// Attach the standalone global interceptor
setupInterceptors(apiClient);

// Standardized API Helpers
export const getRequest = async <T,>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.get<T>(url, config);
  return response.data;
};

export const postRequest = async <T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.post<T>(url, data, config);
  return response.data;
};

export const putRequest = async <T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.put<T>(url, data, config);
  return response.data;
};

export const patchRequest = async <T, D = unknown>(url: string, data?: D, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.patch<T>(url, data, config);
  return response.data;
};

export const deleteRequest = async <T,>(url: string, config?: AxiosRequestConfig): Promise<T> => {
  const response = await apiClient.delete<T>(url, config);
  return response.data;
};

export const postStreamRequest = async (url: string, data?: unknown, signal?: AbortSignal): Promise<Response> => {
  const response = await fetch(`${API_URL}${url}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    },
    body: data ? JSON.stringify(data) : undefined,
    credentials: 'include',
    signal,
  });
  
  if (!response.ok) {
    throw new Error(`HTTP stream request failed with status: ${response.status}`);
  }
  
  return response;
};
