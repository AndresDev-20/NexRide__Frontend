import axios from 'axios';
import { obtenerToken } from '../utils/sesion';

/**
 * Cliente HTTP de toda la app. Las páginas no lo usan directo: lo usan los services de cada módulo.
 * - Agrega el token en cada petición.
 * - Si la API responde 401 (sesión vencida), emite el evento 'sesion:expirada' para que
 *   el AuthContext cierre la sesión (Fase 1).
 * - Convierte cualquier error en { status, message, errors } con mensajes en español.
 */

export const EVENTO_SESION_EXPIRADA = 'sesion:expirada';

// Sin Content-Type fijo: axios pone application/json cuando el cuerpo es un objeto y
// multipart/form-data (con su boundary) cuando es un FormData, como al subir imágenes
const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 20000
});

axiosClient.interceptors.request.use((config) => {
  const token = obtenerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const normalizarError = (error) => {
  if (axios.isCancel(error)) {
    return { status: 0, message: 'Petición cancelada', errors: [], cancelado: true };
  }

  // Sin respuesta: el servidor está apagado, no hay internet o se agotó el tiempo
  if (!error.response) {
    const message = error.code === 'ECONNABORTED'
      ? 'El servidor tardó demasiado en responder'
      : 'No se pudo conectar con el servidor. Revisa tu conexión';
    return { status: 0, message, errors: [] };
  }

  const { status, data } = error.response;
  return {
    status,
    message: data?.message || 'Ocurrió un error inesperado',
    errors: Array.isArray(data?.errors) ? data.errors : [],
    data: data?.data,
    // En descargas (responseType: 'blob') el error llega como Blob: se guarda para leerlo después
    blob: data instanceof Blob ? data : undefined
  };
};

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizado = normalizarError(error);

    // El login también puede responder 401 (credenciales malas): ahí no se cierra ninguna sesión
    const esLogin = error.config?.url?.includes('/auth/login');
    if (normalizado.status === 401 && !esLogin) {
      window.dispatchEvent(new CustomEvent(EVENTO_SESION_EXPIRADA, { detail: { message: normalizado.message } }));
    }

    return Promise.reject(normalizado);
  }
);

export default axiosClient;
