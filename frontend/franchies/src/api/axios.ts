import axios from 'axios';
import type {
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from 'axios';

// 👉 baseURL chuẩn cho dev + production
// Dev: proxy thông qua '/api', Prod: dùng full VITE_AUTH_SERVICE_URL
const apiUrl = import.meta.env.DEV
  ? ''  // Dev: endpoints include full /api/auth-service/... paths, proxy handles routing
  : (import.meta.env.VITE_AUTH_SERVICE_URL || import.meta.env.VITE_API_BASE_URL);

type CustomAxiosRequestConfig = InternalAxiosRequestConfig & {
  skipAuth?: boolean;
};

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
    // Note: baseURL is '' in dev, so no double /api issue anymore

    const token = getStoredToken();
    const fullUrl = `${config.url || ''}`;

    // 👉 detect public API (login/register)
    const isPublicAuthEndpoint =
      /\/auth.*\/login|\/auth.*\/register|\/auth.*\/refresh/i.test(fullUrl);

    const skipAuth =
      config.skipAuth ||
      config.headers?.['X-Skip-Auth'] === 'true';

    // 👉 attach token nếu cần
    if (token && !isPublicAuthEndpoint && !skipAuth) {
      config.headers.Authorization = `Bearer ${token}`;
      console.debug('[axios] Token attached to', config.url, {
        hasToken: !!token,
        tokenPrefix: token.substring(0, 15) + '...',
        authHeader: config.headers.Authorization.substring(0, 20) + '...'
      });
    } else if (!token) {
      console.warn('[axios] No token found for request to', config.url);
    }

    return config;
  },
  (error) => Promise.reject(error)
);


// ================= RESPONSE =================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url;
    
    console.error('[axios] Response error:', {
      status,
      url,
      statusCode: error.response?.data?.statusCode,
      message: error.response?.data?.message || error.message,
      hasToken: !!localStorage.getItem('auth_token')
    });

    if (status === 401) {
      console.warn('[axios] 401 Unauthorized - clearing storage and redirecting to login');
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
    } else if (status === 403) {
      console.error('[axios] 403 Forbidden - user may not have required permissions for this endpoint');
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