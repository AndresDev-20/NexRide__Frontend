import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

// Categorías: con `arbol` vienen las principales con sus subcategorías adentro
export const listarCategorias = async ({ arbol = false, q, activo } = {}) => {
  const params = { arbol: String(arbol) };
  if (q) params.q = q;
  if (activo !== undefined && activo !== '') params.activo = String(activo);
  const { data } = await axiosClient.get(ENDPOINTS.categorias, { params });
  return data.data;
};

export const crearCategoria = async (categoria) => {
  const { data } = await axiosClient.post(ENDPOINTS.categorias, categoria);
  return data.data;
};

export const actualizarCategoria = async (id, cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.categoria(id), cambios);
  return data.data;
};

export const eliminarCategoria = async (id) => {
  await axiosClient.delete(ENDPOINTS.categoria(id));
};

export const listarMarcas = async (params = {}) => {
  const limpio = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined));
  const { data } = await axiosClient.get(ENDPOINTS.marcas, { params: limpio });
  return { datos: data.data, meta: data.meta };
};

// Todas las marcas activas, para llenar selects
export const listarMarcasParaSelect = async () => (await listarMarcas({ limit: 100, activo: 'true' })).datos;

export const crearMarca = async (marca) => {
  const { data } = await axiosClient.post(ENDPOINTS.marcas, marca);
  return data.data;
};

export const actualizarMarca = async (id, cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.marca(id), cambios);
  return data.data;
};

export const eliminarMarca = async (id) => {
  await axiosClient.delete(ENDPOINTS.marca(id));
};
