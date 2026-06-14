// campuscart-frontend/src/api/axios.js

import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 
                 'https://campuscart-backend-agca.onrender.com/api/v1';

console.log('API URL:', BASE_URL); // temporary — helps debug

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30 seconds — Render free tier is slow to wake up
  headers: { 'Content-Type': 'application/json' },
});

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

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.status, error.message);
    if (error.response?.status === 401) {
      localStorage.removeItem('campuscart_token');
      localStorage.removeItem('campuscart_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;