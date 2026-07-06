// src/api/axios.ts
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080', // URL por defecto del backend
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de REQUEST: Inyecta el token automáticamente si existe
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor de RESPONSE: Maneja errores globales (como el 401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si el backend responde 401 (No autorizado), limpiamos y redirigimos
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      // Redirección forzada al login (react-router se encargará de esto de forma más elegante después)
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;