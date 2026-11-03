import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

export const listarCompras = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.compras, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

// Con detalles, cuenta por pagar y pagos
export const obtenerCompra = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.compra(id));
  return data.data;
};

// Los totales los calcula el backend; aquí solo se envían las líneas
export const registrarCompra = async (compra) => {
  const { data } = await axiosClient.post(ENDPOINTS.compras, compra);
  return data.data;
};

export const anularCompra = async (id, motivo) => {
  const { data } = await axiosClient.post(ENDPOINTS.compraAnular(id), { motivo });
  return data.data;
};
