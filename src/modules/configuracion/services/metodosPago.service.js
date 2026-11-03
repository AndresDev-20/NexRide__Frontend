import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

// `soloActivos` para el punto de venta; sin él, todos (pantalla de configuración)
export const listarMetodosPago = async (soloActivos = false) => {
  const { data } = await axiosClient.get(ENDPOINTS.metodosPago, { params: soloActivos ? { activos: 'true' } : {} });
  return data.data;
};

export const crearMetodoPago = async ({ nombre, requiereReferencia }) => {
  const { data } = await axiosClient.post(ENDPOINTS.metodosPago, { nombre, requiereReferencia });
  return data.data;
};

export const actualizarMetodoPago = async (id, cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.metodoPago(id), cambios);
  return data.data;
};

export const cambiarEstadoMetodoPago = async (id, activo) => {
  const { data } = await axiosClient.patch(ENDPOINTS.metodoPagoEstado(id), { activo });
  return data.data;
};
