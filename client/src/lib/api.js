import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      const path = window.location.pathname;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (!path.startsWith("/login") && !path.startsWith("/register") && !path.startsWith("/share")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default api;

export async function unwrap(responsePromise) {
  const res = await responsePromise;
  return res.data?.data ?? res.data;
}
