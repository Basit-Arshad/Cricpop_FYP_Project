import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => {
    const method = response.config.method?.toLowerCase();
    if (response.config.url?.startsWith("/cart") && method !== "get") {
      window.dispatchEvent(new Event("cart:updated"));
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.startsWith("/auth/login")) {
      ["token", "user", "lastActivityAt"].forEach((key) => localStorage.removeItem(key));
    }
    return Promise.reject(error);
  }
);

export default api;
