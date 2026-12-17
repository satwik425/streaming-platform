// src/api/axiosInstance.js
import axios from "axios";

const TOKEN_STORAGE_KEY = "auth_token";

const axiosInstance = axios.create({
  baseURL:         import.meta.env.VITE_API_URL || "http://localhost:3000",
  withCredentials: true,   // sends httpOnly cookie when same-site or allowed
});

axiosInstance.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token && !config.headers?.Authorization) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // ignore storage access errors
  }
  return config;
});

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore storage access errors
  }
}

export default axiosInstance;
