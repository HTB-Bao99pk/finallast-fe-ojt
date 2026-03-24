import axios from 'axios';
import type {
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
  AxiosError,
} from 'axios';

// Base URL for dev and production
const runtimeApiBase =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  '/api';

const apiUrl = import.meta.env.DEV
  ? '/api'
  : runtimeApiBase;

type CustomAxiosRequestConfig = InternalAxiosRequestConfig & {
  skipAuth?: boolean;
  __pathFallbackRetried?: boolean;
};

const PUBLIC_NO_AUTH_PATH_REGEX =
  /\/(?:api\/)?products\/cart(?:\/|$)/i;

function resolveFallbackPath(url: string): string | null {
  const replacements: Array<[string, string]> = [
    ['/api/engagement-service/', '/api/v1/engagement/'],
    ['/api/v1/engagement/', '/api/engagement-service/'],
    ['/engagement-service/', '/v1/engagement/'],
    ['/v1/engagement/', '/engagement-service/'],
    ['/api/reports-service/', '/api/report-service/'],
    ['/api/report-service/', '/api/reports-service/'],
    ['/api/notifications', '/api/notification-service/notifications'],
    ['/api/notification-service/notifications', '/api/notifications'],
    ['/api/v1/engagement/', '/api/v1/api/engagement/'],
    ['/api/v1/api/engagement/', '/api/v1/engagement/'],
    ['/v1/engagement/', '/v1/api/engagement/'],
    ['/v1/api/engagement/', '/v1/engagement/'],
  ];

  for (const [from, to] of replacements) {
    if (url.includes(from)) {
      return url.replace(from, to);
    }
  }

  return null;
}

// 👉 lấy token
function getStoredToken(): string | null {
  const directToken =
    localStorage.getItem('token') ??
    localStorage.getItem('auth_token') ??
    sessionStorage.getItem('token') ??
    sessionStorage.getItem('auth_token');

  if (directToken) return directToken;

  const rawUser =
    localStorage.getItem('auth_user') ??
    sessionStorage.getItem('auth_user');

  if (!rawUser) return null;

  try {
    const user = JSON.parse(rawUser);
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


// ================= REQUEST =================
api.interceptors.request.use(
  (config: CustomAxiosRequestConfig) => {

    // Avoid duplicate /api when baseURL already ends with /api
    const normalizedBase =
      typeof config.baseURL === 'string'
        ? config.baseURL.replace(/\/+$/, '')
        : '';

    if (
      normalizedBase.endsWith('/api') &&
      typeof config.url === 'string' &&
      config.url.startsWith('/api/')
    ) {
      config.url = config.url.slice(4);
    }

    const token = getStoredToken();
    const fullUrl = `${config.url || ''}`;

    // 👉 detect public API (login/register)
    const isPublicAuthEndpoint =
      /\/auth.*\/login|\/auth.*\/register|\/auth.*\/refresh/i.test(fullUrl);
    const isPublicNoAuthEndpoint = PUBLIC_NO_AUTH_PATH_REGEX.test(fullUrl);

    const skipAuth =
      config.skipAuth ||
      config.headers?.['X-Skip-Auth'] === 'true';

    // 👉 attach token nếu cần
    if (token && !isPublicAuthEndpoint && !isPublicNoAuthEndpoint && !skipAuth) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);


// ================= RESPONSE =================
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const requestConfig = error.config as CustomAxiosRequestConfig | undefined;

    if (
      error.response?.status === 404 &&
      requestConfig &&
      !requestConfig.__pathFallbackRetried &&
      typeof requestConfig.url === 'string'
    ) {
      const fallbackUrl = resolveFallbackPath(requestConfig.url);
      if (fallbackUrl && fallbackUrl !== requestConfig.url) {
        return api.request({
          ...requestConfig,
          url: fallbackUrl,
          __pathFallbackRetried: true,
        });
      }
    }

    if (error.response?.status === 401) {
      const keys = [
        'token',
        'auth_token',
        'refresh_token',
        'auth_user',
      ];

      keys.forEach(key => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });

      if (location.pathname !== '/login') {
        location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);


// ================= API UTILS =================
export const apiUtils = {
  get: async <T>(url: string, params?: any, config?: AxiosRequestConfig): Promise<T> => {
    const res = await api.get<T>(url, { ...config, params });
    return res.data;
  },

  post: async <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const res = await api.post<T>(url, data, config);
    return res.data;
  },

  put: async <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const res = await api.put<T>(url, data, config);
    return res.data;
  },

  delete: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    const res = await api.delete<T>(url, config);
    return res.data;
  },

  patch: async <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    const res = await api.patch<T>(url, data, config);
    return res.data;
  },
};

export default api;
