// src/api/axios.js

import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // 15 seconds — fail fast if server is unresponsive
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor ────────────────────────────────────────────────────────
// Automatically attaches the JWT to every outgoing request.
// This runs BEFORE the request is sent.
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('campuscart_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor ───────────────────────────────────────────────────────
// Handles 401 (token expired) globally — redirect to login.
// This means no single component needs to handle auth errors.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stale token
      localStorage.removeItem('campuscart_token');
      localStorage.removeItem('campuscart_user');
      // Redirect to login without causing a full page reload loop
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;