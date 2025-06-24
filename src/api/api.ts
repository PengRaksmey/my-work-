// import { notification } from "antd";
// import axios from "axios";

// // Set base URL of your Laravel backend API
// const API_BASE_URL = "http://localhost:8000/api";

// // Get token from localStorage (you can customize this if using cookies or another storage)
// const getToken = () => {
//   return localStorage.getItem("token");
// };

// // Axios instance
// const api = axios.create({
//   baseURL: API_BASE_URL,
//   headers: {
//     Accept: "application/json",
//     "Content-Type": "application/json",
//   },
// });

// // Add token to every request (if available)
// api.interceptors.request.use((config) => {
//   const token = getToken();
//   if (token && config.headers) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     const status = error?.response?.status;
//     const data = error?.response?.data;

//     console.error("API Error:", error);

//     if (status === 401) {
//       notification.error({
//         message: "Unauthorized",
//         description: "Your session has expired. Please log in again.",
//       });
//       localStorage.removeItem("token");
//       window.location.href = "/login";
//     } else if (status === 403) {
//       notification.error({
//         message: "Forbidden",
//         description: "You don't have permission to perform this action.",
//       });
//     } else if (status === 404) {
//       notification.error({
//         message: "Not Found",
//         description: "Requested resource not found.",
//       });
//     } else if (status >= 500) {
//       notification.error({
//         message: "Server Error",
//         description:
//           data?.error || "A server error occurred. Please try again later.",
//       });
//     } else if (error?.message === "Network Error") {
//       notification.error({
//         message: "Network Error",
//         description: "Please check your internet connection.",
//       });
//     }

//     return Promise.reject(error);
//   }
// );

// export default api;

import axios from "axios";
import { config } from "../utils/config";

const api = axios.create({
  baseURL: config.base_url,
  headers: {
    Accept: "application/json",
    //"Content-Type": "application/json",
  },
});

// Attach Bearer token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Unified global error interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const response = error.response;

    let message = "Something went wrong.";
    const fieldErrors: Record<string, any> = {};

    if (!response) {
      message = "No response from server. Check your network or CORS settings.";
      return Promise.reject({ message, fieldErrors });
    }

    const { status, data } = response;
    const extractMessage = () => data?.message || data?.error || message;

    switch (status) {
      case 400:
      case 401:
      case 403:
      case 404:
      case 500:
        message = extractMessage();
        break;

      case 422:
        if (data?.errors) {
          for (const field in data.errors) {
            fieldErrors[field] = {
              help: data.errors[field][0],
              validateStatus: "error",
              hasFeedback: true,
            };
          }
        }
        message = extractMessage();
        break;

      default:
        message = extractMessage();
        break;
    }

    return Promise.reject({ message, fieldErrors });
  }
);

export default api;
