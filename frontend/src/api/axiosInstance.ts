import axios, { AxiosError } from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse } from '../types/api.types';
import type { LoginResponseDto } from '../types/auth.types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:9090';
const ACCESS_TOKEN_KEY = 'accessToken';

export const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, 
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});


let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function drainQueue(token: string | null, error: unknown) {
  pendingQueue.forEach(({ resolve, reject }) =>
    token ? resolve(token) : reject(error),
  );
  pendingQueue = [];
}

// ─── Response interceptor ── unwrap envelope, auto-refresh on 401 ────────────

api.interceptors.response.use(
  (response) => {
    // Every backend response is wrapped in ApiResponse<T>. Unwrap it so
    // callers get the inner `data` value directly from response.data.
    const envelope = response.data as ApiResponse<unknown>;
    if (envelope && 'data' in envelope) {
      response.data = envelope.data;
    }
    return response;
  },

  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & {
      _retried?: boolean;
    };

    // ── 401: try to refresh once ─────────────────────────────────────────────
    if (error.response?.status === 401 && original && !original._retried) {
      original._retried = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({
            resolve: (token) => {
              original.headers.Authorization = `Bearer ${token}`;
              resolve(api(original));
            },
            reject,
          });
        });
      }

      isRefreshing = true;
      try {
        // withCredentials sends the refresh-token cookie — no body needed
        const { data } = await axios.post<ApiResponse<LoginResponseDto>>(
          `${BASE_URL}/auth/refresh`,
          null,
          { withCredentials: true },
        );

        const newToken = data.data?.accessToken;
        if (!newToken) throw new Error('Empty token in refresh response');

        localStorage.setItem(ACCESS_TOKEN_KEY, newToken);
        api.defaults.headers.common.Authorization = `Bearer ${newToken}`;
        drainQueue(newToken, null);

        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch (refreshError) {
        drainQueue(null, refreshError);
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        // Clear persisted auth store and redirect to login
        localStorage.removeItem('auth');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // ── Surface the backend's error message for all other failures ───────────
    const envelope = error.response?.data as ApiResponse<unknown> | undefined;
    if (envelope?.apiError) {
      const msg =
        envelope.apiError.subErrors?.join(', ') ?? envelope.apiError.message;
      return Promise.reject(new Error(msg));
    }

    return Promise.reject(error);
  },
);

export default api;
