import axios from "axios";
import type {
  AxiosRequestConfig,
  InternalAxiosRequestConfig,
} from "axios";
import { API_GATEWAY } from "../constants/api";
import { toAppError } from "../utils/errorMessage";

const apiUrl = import.meta.env.DEV ? "/api" : API_GATEWAY;

export type CustomAxiosRequestConfig = AxiosRequestConfig & {
  skipAuth?: boolean;
};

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
    // Invoice create endpoints fallback
    ['/api/invoices/create/guest', '/api/invoices'],
    ['/api/invoices/create/', '/api/invoices/'],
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
    globalThis.localStorage?.getItem("accessToken") ??
    globalThis.localStorage?.getItem("token") ??
    globalThis.localStorage?.getItem("auth_token") ??
    globalThis.sessionStorage?.getItem("accessToken") ??
    globalThis.sessionStorage?.getItem("token") ??
    globalThis.sessionStorage?.getItem("auth_token");

  if (directToken) return directToken;

  const rawUser =
    globalThis.localStorage?.getItem("auth_user") ??
    globalThis.localStorage?.getItem("user") ??
    globalThis.sessionStorage?.getItem("auth_user") ??
    globalThis.sessionStorage?.getItem("user");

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
    "Content-Type": "application/json",
  },
});


// ================= REQUEST =================
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig & { skipAuth?: boolean }) => {
    // In DEV mode: Remove /api/ prefix (baseURL is already /api)
    // In PROD mode: Keep /api/ prefix (gateway will handle routing)
    if (
      config.baseURL === "/api" &&
      typeof config.url === "string" &&
      config.url.startsWith("/api/")
    ) {
      config.url = config.url.slice(4);
    }

    const token = getStoredToken();
    const url = config.url || "";
    const fullUrl =
      url.startsWith("http://") || url.startsWith("https://")
        ? url
        : `${config.baseURL || ""}${url}`;

    const skipAuth =
      Boolean(config.skipAuth) ||
      config.headers?.["X-Skip-Auth"] === "true" ||
      config.headers?.["X-Skip-Auth"] === "1";

    const manualAuthorization =
      config.headers.get("Authorization") ||
      config.headers.get("authorization");

    const isPublicAuthEndpoint =
      /\/auth-service(?:\/auth)?\/login|\/auth-service\/register|\/auth-service\/refresh|\/auth\/login|\/auth\/register|api-auth-service\/login|api-auth-service\/register/i.test(
        fullUrl,
      );

    if (skipAuth) {
      // Allow caller-provided Authorization for special flows.
      if (!manualAuthorization) {
        config.headers.delete("Authorization");
        config.headers.delete("authorization");
      }
    } else if (token && !isPublicAuthEndpoint) {
      config.headers.set("Authorization", `Bearer ${token}`);
    } else {
      config.headers.delete("Authorization");
      config.headers.delete("authorization");
    }

    if (config.data instanceof FormData) {
      config.headers.delete("Content-Type");
    }

    if (/ngrok(?:-free)?\.app|ngrok\.io/i.test(fullUrl)) {
      config.headers.set("ngrok-skip-browser-warning", "1");
    }

    return config;
  },
  (error) => Promise.reject(error)
);


// ================= RESPONSE =================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    let skipGlobalErrorLog = false;

    if (error.response) {
      if (error.response.status === 401) {
        const skipRedirect =
          error.config?.headers?.["X-Skip-401-Redirect"] === "true" ||
          error.config?.headers?.["X-Skip-401-Redirect"] === "1";
        skipGlobalErrorLog = skipRedirect;

        if (!skipRedirect) {
          [
            "token",
            "accessToken",
            "auth_token",
            "refreshToken",
            "refresh_token",
            "auth_user",
            "user",
            "auth_expires_in",
          ].forEach((key) => {
            globalThis.localStorage?.removeItem(key);
            globalThis.sessionStorage?.removeItem(key);
          });

          if (globalThis.location && globalThis.location.pathname !== "/login") {
            globalThis.location.href = "/login";
          }
        }
      }
      if (!skipGlobalErrorLog) {
        console.error("API Error Response:", error.response.data);
      }
    } else {
      console.error("API Error:", error.message);
    }

    return Promise.reject(toAppError(error));
  }
);


// ================= API UTILS =================
export const apiUtils = {
  async get<T>(url: string, params?: unknown, config?: CustomAxiosRequestConfig): Promise<T> {
    const res = await api.get<T>(url, { ...config, params });
    return res.data;
  },

  async post<T>(url: string, data?: unknown, config?: CustomAxiosRequestConfig): Promise<T> {
    const res = await api.post<T>(url, data, config);
    return res.data;
  },

  async put<T>(url: string, data?: unknown, config?: CustomAxiosRequestConfig): Promise<T> {
    const res = await api.put<T>(url, data, config);
    return res.data;
  },

  async delete<T>(url: string, config?: CustomAxiosRequestConfig): Promise<T> {
    const res = await api.delete<T>(url, config);
    return res.data;
  },

  async patch<T>(url: string, data?: unknown, config?: CustomAxiosRequestConfig): Promise<T> {
    const res = await api.patch<T>(url, data, config);
    return res.data;
  },

  async uploadFiles<T>(
    url: string,
    files: File | File[],
    config?: CustomAxiosRequestConfig,
  ): Promise<T> {
    const formData = new FormData();

    if (Array.isArray(files)) {
      files.forEach((file, index) => formData.append(`file${index}`, file));
    } else {
      formData.append("file", files);
    }

    const res = await api.post<T>(url, formData, {
      ...config,
      headers: {
        ...config?.headers,
        "Content-Type": "multipart/form-data",
      },
    });

    return res.data;
  },
};

export const http = api;

export default api;
