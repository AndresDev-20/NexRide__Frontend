import axiosClient, { renovarSesion } from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

// La sesión que devuelven login, renovar, cambiar empresa y cambiar contraseña:
// { token, usuario, empresa, permisos }. El refresh token llega en una cookie httpOnly.

export const iniciarSesion = async (identificador, password) => {
  const { data } = await axiosClient.post(ENDPOINTS.auth.login, { identificador, password });
  return data.data;
};

// Pide un access token nuevo con la cookie (al abrir la app o cuando el token vence)
export const renovar = () => renovarSesion();

// Cierra la sesión de este equipo (revoca la cookie en el servidor)
export const cerrarSesion = async () => {
  await axiosClient.post(ENDPOINTS.auth.logout);
};

// Cierra las sesiones en todos los equipos
export const cerrarTodasLasSesiones = async () => {
  await axiosClient.post(ENDPOINTS.auth.logoutTodas);
};

// Devuelve [{ uuid, nombre, logoUrl, rol, suspendida, actual }]
export const listarEmpresas = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.auth.empresas);
  return data.data;
};

export const cambiarEmpresa = async (empresaUuid) => {
  const { data } = await axiosClient.post(ENDPOINTS.auth.cambiarEmpresa, { empresaUuid });
  return data.data;
};

// Devuelve { usuario, empresa, permisos }
export const obtenerPerfil = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.auth.perfil);
  return data.data;
};

export const actualizarPerfil = async (datos) => {
  const { data } = await axiosClient.put(ENDPOINTS.auth.perfil, datos);
  return data.data;
};

// Devuelve la sesión nueva: las demás sesiones se cerraron y esta sigue con otro token
export const cambiarPassword = async ({ passwordActual, passwordNueva, confirmacion }) => {
  const { data } = await axiosClient.put(ENDPOINTS.auth.cambiarPassword, { passwordActual, passwordNueva, confirmacion });
  return data.data;
};
