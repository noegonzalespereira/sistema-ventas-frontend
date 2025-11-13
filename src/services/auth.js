import api from './api';
import { jwtDecode } from 'jwt-decode';

/**
 * Esperado desde tu NestJS:
 * POST /auth/login  body: { email, password }
 * Respuesta A: { access_token, user: { id, nombre, email, rol } }
 *   o
 * Respuesta B: { access_token }  -> en ese caso pedimos /auth/profile
 */
export async function loginRequest(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
}

export async function fetchProfile() {
  const { data } = await api.get('/auth/me');
  return data;
}

/** Utilidad: decodifica token si necesitas el rol desde el JWT */
export function decodeToken(token) {
  try {
    return jwtDecode(token);
  } catch {
    return null;
  }
}
