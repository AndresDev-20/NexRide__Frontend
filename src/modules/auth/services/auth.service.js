import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

// Devuelve { token, usuario, permisos }
export const iniciarSesion = async (identificador, password) => {
  const { data } = await axiosClient.post(ENDPOINTS.auth.login, { identificador, password });
  return data.data;
};

// Devuelve { usuario, permisos }
export const obtenerPerfil = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.auth.perfil);
  return data.data;
};

export const actualizarPerfil = async (datos) => {
  const { data } = await axiosClient.put(ENDPOINTS.auth.perfil, datos);
  return data.data;
};

// Devuelve { token }: el token nuevo con el que sigue la sesión
export const cambiarPassword = async ({ passwordActual, passwordNueva, confirmacion }) => {
  const { data } = await axiosClient.put(ENDPOINTS.auth.cambiarPassword, { passwordActual, passwordNueva, confirmacion });
  return data.data;
};
