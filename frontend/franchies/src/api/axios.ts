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

    // 👉 DEBUG: Log for PATCH requests to change role endpoint
    if (config.method?.toUpperCase() === 'PATCH' && fullUrl?.includes('role')) {
      console.log("[axios] ========== PATCH ROLE REQUEST DEBUG ==========");
      console.log("[axios] URL:", fullUrl);
      console.log("[axios] Method:", config.method?.toUpperCase());
      console.log("[axios] isPublicAuthEndpoint:", isPublicAuthEndpoint);
      console.log("[axios] skipAuth:", skipAuth);
      console.log("[axios] Token available:", !!token);
      console.log("[axios] Token prefix:", token ? token.substring(0, 20) + '...' : 'N/A');
      console.log("[axios] Request body:", config.data);
      console.log("[axios] Headers before attachment:", config.headers);
    }

    // 👉 attach token nếu cần
    if (token && !isPublicAuthEndpoint && !skipAuth) {
      config.headers.Authorization = `Bearer ${token}`;
      console.debug('[axios] Token attached to', config.url, {
        hasToken: !!token,
        tokenPrefix: token.substring(0, 15) + '...',
        authHeader: config.headers.Authorization.substring(0, 20) + '...'
      });
      
      // 👉 DEBUG: Log for PATCH role
      if (config.method?.toUpperCase() === 'PATCH' && fullUrl?.includes('role')) {
        console.log("[axios] Token ATTACHED to Authorization header");
        console.log("[axios] Authorization header:", config.headers.Authorization?.substring(0, 30) + '...');
        console.log("[axios] ================================================");
      }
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

    // 👉 DEBUG: Enhanced logging for PATCH role endpoint
    if (error.config?.method?.toUpperCase() === 'PATCH' && url?.includes('role')) {
      console.error("[axios] ========== 403 ROLE REQUEST DEBUG ==========");
      console.error("[axios] Full URL:", url);
      console.error("[axios] HTTP Status:", status);
      console.error("[axios] Response Headers:", error.response?.headers);
      console.error("[axios] Response Body:", error.response?.data);
      console.error("[axios] Response Status Text:", error.response?.statusText);
      console.error("[axios] Request Config:", {
        method: error.config?.method,
        url: error.config?.url,
        data: error.config?.data,
        headers: error.config?.headers,
      });
      console.error("[axios] =========================================");
    }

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