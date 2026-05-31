// src/api/axiosInstance.js
import axios from "axios";

const axiosInstance = axios.create({
  baseURL:         "http://localhost:3000",
  withCredentials: true,   // sends JWT cookie on every request
});

export default axiosInstance;