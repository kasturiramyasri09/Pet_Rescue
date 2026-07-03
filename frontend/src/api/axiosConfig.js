import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL || "http://localhost:5000/api";

const API = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json",
  },
});

// Add a response interceptor to handle CORS and authentication
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Handle specific status codes
      if (error.response.status === 401) {
        // Handle unauthorized access
        localStorage.removeItem('token');
        localStorage.removeItem('adminToken');
        localStorage.removeItem('activeRole');
        window.location.href = '/login';
      }
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received:', error.request);
    } else {
      // Something happened in setting up the request
      console.error('Error setting up request:', error.message);
    }
    return Promise.reject(error);
  }
);

API.interceptors.request.use(
  (config) => {
    const userToken = localStorage.getItem("token");
    const adminToken = localStorage.getItem("adminToken");
    const activeRole = localStorage.getItem("activeRole");

    // backend admin routes always start with /admins or /admins/reports
    // Also recognize admin routes for pets, adoptions, and lost-found
    const isAdminRoute =
      config.url.startsWith("/admins") ||
      config.url.startsWith("/admin") ||
      config.url.includes("/admins") ||
      config.url.startsWith("/pets/admin") ||
      (config.url.startsWith("/adoptions") && activeRole === "admin") ||
      (config.url.startsWith("/lost-found/") && activeRole === "admin");
      
    // Always include token for lost-found routes
    const isLostFoundRoute = config.url.startsWith("/lost-found/");

    let tokenToUse = null;

    if (isAdminRoute) {
      tokenToUse = adminToken;
    } else if (activeRole === "admin" && adminToken) {
      tokenToUse = adminToken;
    } else {
      tokenToUse = userToken;
    }

    // For lost-found routes, always include the user token if available
    if (isLostFoundRoute && userToken) {
      config.headers.Authorization = `Bearer ${userToken}`;
    } else if (tokenToUse) {
      // For other routes, use the existing logic
      config.headers.Authorization = `Bearer ${tokenToUse}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("adminToken");
      localStorage.removeItem("activeRole");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default API;
