import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

// Quita los filtros vacíos para no enviar ?rolId=&activo=
const limpiarParametros = (params) => Object.fromEntries(
  Object.entries(params).filter(([, valor]) => valor !== '' && valor !== undefined && valor !== null)
);

export const listarUsuarios = async (params) => {
  const { data } = await axiosClient.get(ENDPOINTS.usuarios, { params: limpiarParametros(params) });
  return { datos: data.data, meta: data.meta };
};

export const crearUsuario = async (usuario) => {
  const { data } = await axiosClient.post(ENDPOINTS.usuarios, usuario);
  return data.data;
};

export const actualizarUsuario = async (id, cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.usuario(id), cambios);
  return data.data;
};

export const cambiarEstadoUsuario = async (id, activo) => {
  const { data } = await axiosClient.patch(ENDPOINTS.usuarioEstado(id), { activo });
  return data.data;
};

export const restablecerPassword = async (id, password) => {
  await axiosClient.patch(ENDPOINTS.usuarioPassword(id), { password });
};

export const eliminarUsuario = async (id) => {
  await axiosClient.delete(ENDPOINTS.usuario(id));
};
