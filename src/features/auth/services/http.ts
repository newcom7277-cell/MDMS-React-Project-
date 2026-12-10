import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  triggerAuthFailure,
} from "../utils/tokenUtils";

// Extend Axios request config so we can mark a request as already retried
interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Shared Axios instance pointing to our ASP.NET Core Web API
// withCredentials: true tells the browser to send/receive HttpOnly cookies (refreshToken)
const http = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Track whether a token refresh is currently in progress so we only send ONE refresh request
let isRefreshing = false;

// Queue of requests that failed with 401 while a refresh was already in progress
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// REQUEST INTERCEPTOR:
// Runs before every API request and attaches "Authorization: Bearer <accessToken>"
http.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR:
// Runs after every API response. If the backend returns 401 (Access Token expired),
// it automatically calls POST /api/Auth/refresh, updates the tokens, and retries the request.
http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const requestUrl = originalRequest.url?.toLowerCase() ?? "";

    // Never try to refresh if the failed request was login or refresh itself
    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    // If another request is already refreshing the token, wait in the queue
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return http(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      // Call the backend refresh endpoint directly using axios with HttpOnly cookie.
      // Include a stored refresh token only when the API also returned one to the browser.
      const storedRefreshToken = getRefreshToken();
      const refreshResponse = await axios.post<{
        accessToken?: string;
        AccessToken?: string;
        refreshToken?: string;
        RefreshToken?: string;
      }>(
        "/api/Auth/refresh",
        storedRefreshToken ? { refreshToken: storedRefreshToken } : {},
        { withCredentials: true }
      );

      const newAccess =
        refreshResponse.data.accessToken ?? refreshResponse.data.AccessToken;
      const newRefresh =
        refreshResponse.data.refreshToken ?? refreshResponse.data.RefreshToken;

      if (!newAccess) {
        throw new Error("Refresh response did not include an access token");
      }

      setTokens(newAccess, newRefresh);

      // Resume all queued requests with the new access token
      processQueue(null, newAccess);

      originalRequest.headers.Authorization = `Bearer ${newAccess}`;
      return http(originalRequest);
    } catch (refreshError) {
      // Refresh token is expired or invalid -> clear auth state and redirect to login
      processQueue(refreshError, null);
      triggerAuthFailure();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default http;
