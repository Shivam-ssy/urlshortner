import axios from "axios";
import type { RegisterRequest, UrlEntry } from "../types";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach Basic Auth from localStorage on every request
apiClient.interceptors.request.use((config) => {
  const credentials = localStorage.getItem("credentials");
  if (credentials) {
    config.headers["Authorization"] = `Basic ${credentials}`;
  }
  return config;
});

export const authApi = {
  register: (data: RegisterRequest) =>
    apiClient.post("/api/auth/register", data),

  me: (credentials: string) =>
    apiClient.get("/api/auth/me", {
      headers: { Authorization: `Basic ${credentials}` },
    }),
};

export const urlApi = {
  shorten: (data: { originalUrl: string; isPrivate: boolean; expiryDays: number }) =>
    apiClient.post("/api/urls", data),

  getMyUrls: () =>
    apiClient.get<UrlEntry[]>("/api/urls/me"),

  deleteUrl: (id: number) =>
    apiClient.delete(`/api/urls/${id}`),
};

export default apiClient;
