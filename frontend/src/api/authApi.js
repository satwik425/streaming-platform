// src/api/authApi.js
import axiosInstance from "./axiosInstance";

export const authApi = {
  register: (data)  => axiosInstance.post("/api/user/register", data),
  login:    (data)  => axiosInstance.post("/api/user/login",    data),
  logout:   ()      => axiosInstance.post("/api/user/logout"),
};