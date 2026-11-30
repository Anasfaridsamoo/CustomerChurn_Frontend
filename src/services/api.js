import axios from "axios";

const BASE_URL = "http://localhost:8080/api";

const api = axios.create({ baseURL: BASE_URL });

export const clearAuth = () => {
  ["token", "refreshToken", "userId"].forEach((key) =>
    localStorage.removeItem(key)
  );
};

let refreshing = null;

const refreshTokens = () => {
  if (!refreshing) {
    refreshing = axios
      .post(`${BASE_URL}/auth/refresh`, {
        refreshToken: localStorage.getItem("refreshToken"),
      })
      .then(({ data }) => {
        localStorage.setItem("token", data.jwtToken);
        localStorage.setItem("refreshToken", data.refreshToken);
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;

    if (
      error.response?.status !== 401 ||
      request._retry ||
      request.url.includes("/auth/")
    ) {
      return Promise.reject(error);
    }

    request._retry = true;

    try {
      await refreshTokens();
      return api(request);
    } catch {
      clearAuth();
      window.location.assign("/");
      return Promise.reject(error);
    }
  }
);

export default api;