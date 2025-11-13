import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: false, // tu API usa JWT por header, no cookies
});

// Adjunta token en cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); // guarda/lee aquí
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si el backend responde 401, opcionalmente limpias sesión
api.interceptors.response.use(
  r => r,
  (err) => {
    if (err?.response?.status === 401) {
      // opcional: redirigir a /login
      // localStorage.clear();
    }
    return Promise.reject(err);
  }
);

export default api;
