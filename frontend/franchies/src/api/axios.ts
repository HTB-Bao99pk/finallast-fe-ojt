import axios from 'axios';
import type {
  AxiosRequestConfig,
  AxiosResponse,
  AxiosRequestHeaders,
  InternalAxiosRequestConfig,
} from 'axios';
import { API_GATE_WAY } from '../constants/api';

const apiUrl = import.meta.env.DEV ? '/api' : API_GATE_WAY;

type CustomAxiosRequestConfig = InternalAxiosRequestConfig & {
  skipAuth?: boolean;
};

function getStoredToken(): string | null {
  const directToken =
    globalThis.localStorage?.getItem('auth_token') ??
    globalThis.sessionStorage?.getItem('auth_token');

  if (directToken) return directToken;

  const rawUser =
    globalThis.localStorage?.getItem('auth_user') ??
    globalThis.sessionStorage?.getItem('auth_user');

  if (!rawUser) return null;

  try {
    const user = JSON.parse(rawUser) as {
      token?: string;
      accessToken?: string;
      raw?: {
        token?: string;
        accessToken?: string;
      };
    };

    return (
      user.token ||
      user.accessToken ||
      user.raw?.token ||
      user.raw?.accessToken ||
      null
    );
  } catch {
    return null;
  }
}

const api = axios.create({
  baseURL: apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config: CustomAxiosRequestConfig) => {
    // In dev we use baseURL='/api' (Vite proxy). If callers still pass '/api/...',
    // normalize to '/...' to avoid '/api/api/...' requests.
    if (config.baseURL === '/api' && typeof config.url === 'string' && config.url.startsWith('/api/')) {
      config.url = config.url.slice(4);
    }

    const token = getStoredToken();

    const base = config.baseURL || '';
    const urlPart = config.url || '';
    const full = `${base}${urlPart}`;

    const skipAuth =
      Boolean(config.skipAuth) ||
      config.headers?.['X-Skip-Auth'] === 'true' ||
      config.headers?.['X-Skip-Auth'] === '1';

    const isPublicAuthEndpoint =
      /\/auth-service\/login|\/auth-service\/register|\/auth-service\/refresh|\/auth-service\/forgot-password|\/auth\/login|\/auth\/register|\/auth\/refresh|\/auth\/forgot-password/i.test(
        full
      );

    if (token && !isPublicAuthEndpoint && !skipAuth) {
      if (!config.headers) {
        config.headers = {} as AxiosRequestHeaders;
      }
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData && config.headers) {
      delete config.headers['Content-Type'];
    }

    try {
      if (!config.headers) {
        config.headers = {} as AxiosRequestHeaders;
      }

      const isNgrokTarget =
        /https:\/\/[^/]*ngrok(?:-free)?\.app/i.test(full) ||
        /https:\/\/[^/]*ngrok\.io/i.test(full);

      if (isNgrokTarget) {
        config.headers['ngrok-skip-browser-warning'] = '1';
      } else {
        delete config.headers['ngrok-skip-browser-warning'];
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.debug('ngrok header detection error:', error);
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        globalThis.localStorage?.removeItem('auth_token');
        globalThis.localStorage?.removeItem('refresh_token');
        globalThis.localStorage?.removeItem('auth_user');
        globalThis.localStorage?.removeItem('auth_expires_in');
        globalThis.sessionStorage?.removeItem('auth_token');
        globalThis.sessionStorage?.removeItem('refresh_token');
        globalThis.sessionStorage?.removeItem('auth_user');
        globalThis.sessionStorage?.removeItem('auth_expires_in');

        if (globalThis.location && globalThis.location.pathname !== '/login') {
          globalThis.location.href = '/login';
        }
      }

      console.error('API Error Response:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          data: error.config?.data,
        },
      });
    } else if (error.request) {
      console.error('API Network Error:', error.request);
    } else {
      console.error('API Setup Error:', error.message);
    }

    return Promise.reject(error);
  }
);

const apiUtils = {
  get<T>(url: string, params?: object, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return api.get<T>(url, {
      ...config,
      params,
    });
  },

  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return api.post<T>(url, data, {
      ...config,
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
    });
  },

  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return api.put<T>(url, data, config);
  },

  delete<T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return api.delete<T>(url, config);
  },

  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return api.patch<T>(url, data, config);
  },

  async uploadFiles<T>(url: string, files: File | File[], config?: AxiosRequestConfig): Promise<T> {
    const formData = new FormData();

    if (Array.isArray(files)) {
      files.forEach((file, index) => {
        formData.append(`file${index}`, file);
      });
    } else {
      formData.append('file', files);
    }

    const response = await api.post<T>(url, formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },
};

export { apiUtils };
export default api;