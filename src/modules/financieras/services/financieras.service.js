import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

// Cada financiera trae porCobrar (lo que debe) y totalVentas
export const listarFinancieras = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.financieras, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

// Las activas, para escogerlas en el punto de venta
export const listarFinancierasActivas = async () => (await listarFinancieras({ activo: 'true', limit: 100 })).datos;

export const crearFinanciera = async (financiera) => {
  const { data } = await axiosClient.post(ENDPOINTS.financieras, financiera);
  return data.data;
};

export const actualizarFinanciera = async (id, cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.financiera(id), cambios);
  return data.data;
};

export const cambiarEstadoFinanciera = async (id, activo) => {
  const { data } = await axiosClient.patch(ENDPOINTS.financieraEstado(id), { activo });
  return data.data;
};

// Lo que deben las financieras. meta.totales = { pendiente, ventasPendientes, recibido }
export const listarCobros = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.financierasCobros, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

// { valorRecibido?, fecha?, referencia? }
export const recibirCobro = async (id, datos) => {
  const { data } = await axiosClient.post(ENDPOINTS.financieraCobroRecibir(id), datos);
  return data.data;
};

export const deshacerCobro = async (id) => {
  const { data } = await axiosClient.post(ENDPOINTS.financieraCobroDeshacer(id));
  return data.data;
};
