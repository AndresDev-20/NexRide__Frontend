import axios from 'axios';
import { guardarToken, tokenPara, obtenerTokenSoporte } from '../utils/sesion';

/**
 * Cliente HTTP de toda la app. Las páginas no lo usan directo: lo usan los services de cada módulo.
 * - Agrega el access token (en memoria) en cada petición.
 * - Manda las cookies (withCredentials): así viaja la cookie httpOnly del refresh token a /auth.
 * - Si la API responde 401 (el access token de 15 minutos venció), renueva la sesión en
 *   silencio con POST /auth/refresh y repite la petición. El usuario no nota nada: el POS no
 *   pierde el carrito ni el formulario lo que llevaba escrito.
 * - Si la sesión ya no se puede renovar, emite 'sesion:expirada' y el AuthContext la cierra.
 * - Si la API pide cambiar la contraseña temporal (403 DEBE_CAMBIAR_PASSWORD), lo avisa.
 * - Modo soporte: las rutas de un almacén van con el token de soporte. Ese token no se renueva:
 *   si responde 401, el soporte terminó y se emite 'soporte:terminado'.
 * - Convierte cualquier error en { status, message, errors } con mensajes en español.
 */

export const EVENTO_SESION_EXPIRADA = 'sesion:expirada';
// Llega con la sesión renovada en detail: { token, usuario, empresa, permisos }
export const EVENTO_SESION_RENOVADA = 'sesion:renovada';
export const EVENTO_DEBE_CAMBIAR_PASSWORD = 'sesion:debe-cambiar-password';
export const EVENTO_SOPORTE_TERMINADO = 'soporte:terminado';

// Sin VITE_API_URL (producción en Netlify) se usa /api/v1 del mismo sitio: Netlify lo reenvía al VPS
const URL_API = import.meta.env.VITE_API_URL || '/api/v1';

// Sin Content-Type fijo: axios pone application/json cuando el cuerpo es un objeto y
// multipart/form-data (con su boundary) cuando es un FormData, como al subir imágenes
const axiosClient = axios.create({
  baseURL: URL_API,
  timeout: 20000,
  withCredentials: true
});

axiosClient.interceptors.request.use((config) => {
  const token = tokenPara(config.url);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.conSoporte = Boolean(token && token === obtenerTokenSoporte());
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

// Avisa a la app que algo se guardó (venta, compra, ajuste, pago…). Lo escucha, por ejemplo, la
// campana de alertas para revisar de inmediato si un producto se agotó.
export const EVENTO_DATOS_CAMBIARON = 'nexride:datos-cambiaron';

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

// Pide un access token nuevo con la cookie. Usa axios "puro" (sin los interceptores de abajo)
// para que un 401 aquí no dispare otra renovación.
const pedirRenovacion = async () => {
  for (let intento = 1; ; intento += 1) {
    try {
      const { data } = await axios.post(`${URL_API}/auth/refresh`, null, { withCredentials: true, timeout: 20000 });
      guardarToken(data.data.token);
      window.dispatchEvent(new CustomEvent(EVENTO_SESION_RENOVADA, { detail: data.data }));
      return data.data;
    } catch (error) {
      // Si otra pestaña renovó en el mismo instante, la cookie ya cambió: un reintento basta
      if (error.response?.status === 401 && intento === 1) {
        await esperar(400);
        continue;
      }
      throw normalizarError(error);
    }
  }
};

// Una sola renovación a la vez: si diez peticiones vencen juntas, todas esperan la misma
let renovacionEnCurso = null;
export const renovarSesion = () => {
  renovacionEnCurso ??= pedirRenovacion().finally(() => {
    renovacionEnCurso = null;
  });
  return renovacionEnCurso;
};

// Rutas de /auth que no usan el access token: su 401 no es "sesión vencida"
const esRutaSinToken = (url = '') => /\/auth\/(login|refresh|logout)$/.test(url);

const avisarSesionExpirada = (message) => {
  window.dispatchEvent(new CustomEvent(EVENTO_SESION_EXPIRADA, { detail: { message } }));
};

axiosClient.interceptors.response.use(
  (response) => {
    const metodo = response.config?.method;
    if (metodo && metodo !== 'get' && !response.config.url?.includes('/auth/')) {
      window.dispatchEvent(new Event(EVENTO_DATOS_CAMBIARON));
    }
    return response;
  },
  async (error) => {
    const normalizado = normalizarError(error);
    const config = error.config;

    // Modo soporte: su token no se renueva. Un 401 quiere decir que se cerró o se venció
    if (normalizado.status === 401 && config?.conSoporte) {
      window.dispatchEvent(new CustomEvent(EVENTO_SOPORTE_TERMINADO, { detail: { message: normalizado.message } }));
      return Promise.reject(normalizado);
    }

    // El login también puede responder 401 (credenciales malas): ahí no se renueva ni se cierra nada
    if (normalizado.status === 401 && config && !esRutaSinToken(config.url)) {
      if (!config.reintentoSesion) {
        try {
          await renovarSesion();
        } catch (fallo) {
          // 401: la sesión terminó. 403: la empresa fue suspendida o se perdió el acceso
          if (fallo.status === 401 || fallo.status === 403) avisarSesionExpirada(fallo.message);
          return Promise.reject(fallo.status ? fallo : normalizado);
        }
        // Repite la petición original con el token nuevo (lo pone el interceptor de arriba)
        return axiosClient({ ...config, reintentoSesion: true });
      }
      avisarSesionExpirada(normalizado.message);
    }

    if (normalizado.status === 403 && normalizado.errors.some((e) => e.codigo === 'DEBE_CAMBIAR_PASSWORD')) {
      window.dispatchEvent(new Event(EVENTO_DEBE_CAMBIAR_PASSWORD));
    }

    return Promise.reject(normalizado);
  }
);

export default axiosClient;
