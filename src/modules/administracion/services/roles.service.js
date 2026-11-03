import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

export const listarRoles = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.roles, { params });
  return { datos: data.data, meta: data.meta };
};

// Todos los roles activos, para llenar selects (los roles son pocos)
export const listarRolesParaSelect = async () => {
  const { datos } = await listarRoles({ limit: 100, activo: 'true' });
  return datos;
};

export const obtenerRol = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.rol(id));
  return data.data;
};

export const crearRol = async ({ nombre, descripcion, permisoIds }) => {
  const { data } = await axiosClient.post(ENDPOINTS.roles, { nombre, descripcion, permisoIds });
  return data.data;
};

export const actualizarRol = async (id, cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.rol(id), cambios);
  return data.data;
};

export const asignarPermisos = async (id, permisoIds) => {
  const { data } = await axiosClient.put(ENDPOINTS.rolPermisos(id), { permisoIds });
  return data.data;
};

export const eliminarRol = async (id) => {
  await axiosClient.delete(ENDPOINTS.rol(id));
};

// Catálogo agrupado por módulo: [{ modulo, etiqueta, permisos: [...] }]
export const listarPermisos = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.permisos);
  return data.data;
};
