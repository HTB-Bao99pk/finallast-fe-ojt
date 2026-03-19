import axios from 'axios';
import type {
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { API_GATE_WAY } from '../constants/api';

// Xác định baseURL dựa trên môi trường
const apiUrl = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? '/api' : API_GATE_WAY);

type CustomAxiosRequestConfig = InternalAxiosRequestConfig & {
  skipAuth?: boolean;
};

// Hàm lấy token linh hoạt từ localStorage/sessionStorage
function getStoredToken(): string | null {
  const directToken =
    globalThis.localStorage?.getItem('token') ??
    globalThis.localStorage?.getItem('auth_token') ??
    globalThis.sessionStorage?.getItem('token') ??
    globalThis.sessionStorage?.getItem('auth_token');

  if (directToken) return directToken;

  const rawUser =
    globalThis.localStorage?.getItem('auth_user') ??
    globalThis.sessionStorage?.getItem('auth_user');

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

// REQUEST INTERCEPTOR
api.interceptors.request.use(
  (config: CustomAxiosRequestConfig) => {
    // Xử lý Vite Proxy: tránh lặp /api/api
    if (config.baseURL === '/api' && typeof config.url === 'string' && config.url.startsWith('/api/')) {
      config.url = config.url.slice(4);
    }

    const token = getStoredToken();
    const fullUrl = `${config.baseURL || ''}${config.url || ''}`;

    const skipAuth =
      Boolean(config.skipAuth) ||
      config.headers?.['X-Skip-Auth'] === 'true' ||
      config.headers?.['X-Skip-Auth'] === '1';

    // Các endpoint không cần token
    const isPublicAuthEndpoint =
      /\/auth-service\/login|\/auth-service\/register|\/auth-service\/refresh|\/auth\/login|\/auth\/register/i.test(
        fullUrl
      );

    if (token && !isPublicAuthEndpoint && !skipAuth) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Tự động xóa Content-Type nếu là FormData để trình duyệt tự set boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    // Xử lý bỏ qua cảnh báo của ngrok nếu đang dùng tunnel
    const isNgrokTarget = /ngrok(?:-free)?\.app|ngrok\.io/i.test(fullUrl);
    if (isNgrokTarget) {
      config.headers['ngrok-skip-browser-warning'] = '1';
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Xử lý khi token hết hạn hoặc không hợp lệ
      if (error.response.status === 401) {
        const keysToRemove = ['token', 'auth_token', 'refresh_token', 'auth_user', 'auth_expires_in'];
        keysToRemove.forEach(key => {
          globalThis.localStorage?.removeItem(key);
          globalThis.sessionStorage?.removeItem(key);
        });

        if (globalThis.location && globalThis.location.pathname !== '/login') {
          globalThis.location.href = '/login';
        }
      }
      console.error('API Error Response:', error.response.data);
    } else {
      console.error('API Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// API UTILS WRAPPER (Trả về data trực tiếp để giữ logic code cũ)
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

  async uploadFiles<T>(url: string, files: File | File[], config?: AxiosRequestConfig): Promise<T> {
    const formData = new FormData();
    if (Array.isArray(files)) {
      files.forEach((file, index) => formData.append(`file${index}`, file));
    } else {
      formData.append('file', files);
    }
    const res = await api.post<T>(url, formData, {
      ...config,
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
};

export default api;