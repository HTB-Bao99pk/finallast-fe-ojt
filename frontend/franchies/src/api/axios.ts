import axios, { AxiosHeaders, type AxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: new AxiosHeaders({
    "Content-Type": "application/json",
  }),
});

// REQUEST
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") ||
      sessionStorage.getItem("token");

    if (!config.headers) {
      config.headers = new AxiosHeaders();
    }

    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }

    if (config.data instanceof FormData) {
      config.headers.delete("Content-Type");
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response) {
      console.error("API ERROR:", error.response);

      if (error.response.status === 401) {
        localStorage.clear();
        sessionStorage.clear();
        window.location.href = "/login";
      }
    } else {
      console.error("NETWORK ERROR:", error);
    }

    return Promise.reject(error);
  }
);

// WRAPPER
export const apiUtils = {
  get: async <T>(url: string, params?: any, config?: AxiosRequestConfig) => {
    const res = await api.get(url, { ...config, params });
    return res.data;
  },

  post: async <T>(url: string, data?: any, config?: AxiosRequestConfig) => {
    const res = await api.post(url, data, config);
    return res.data;
  },

  put: async <T>(url: string, data?: any, config?: AxiosRequestConfig) => {
    const res = await api.put(url, data, config);
    return res.data;
  },

  delete: async <T>(url: string, config?: AxiosRequestConfig) => {
    const res = await api.delete(url, config);
    return res.data;
  },

  patch: async <T>(url: string, data?: any, config?: AxiosRequestConfig) => {
    const res = await api.patch(url, data, config);
    return res.data;
  },
};

export default api;