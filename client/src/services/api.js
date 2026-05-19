import axios from 'axios';
import { getToken, clearAuth } from '../utils/tokenUtils';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// REQUEST interceptor — attach JWT on every request
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE interceptor — if 401, clear auth and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuth();
      // Only redirect if not already on a public page
      const publicPaths = ['/login', '/register', '/forgot-password'];
      const onPublicPage = publicPaths.some((p) =>
        window.location.pathname.startsWith(p)
      );
      if (!onPublicPage) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;