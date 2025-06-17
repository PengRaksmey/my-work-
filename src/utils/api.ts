import axios from "axios";

// Set base URL of your Laravel backend API
const API_BASE_URL = "http://localhost:8000/api";

// Get token from localStorage (you can customize this if using cookies or another storage)
const getToken = () => {
  return localStorage.getItem("token");
};

// Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Add token to every request (if available)
api.interceptors.request.use((config) => {
  //   const token = getToken();
  //   if (token && config.headers) {
  //     config.headers.Authorization = `Bearer ${token}`;
  //   }
  return config;
});

export default api;
