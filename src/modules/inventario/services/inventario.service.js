import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

// { productoId, tipo: 'entrada'|'salida', cantidad, costoUnitario?, motivo } → { productoId, stock, movimiento }
export const ajustarStock = async (ajuste) => {
  const { data } = await axiosClient.post(ENDPOINTS.inventarioAjustes, ajuste);
  return data.data;
};

export const listarMovimientos = async (params) => {
  const limpio = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));
  const { data } = await axiosClient.get(ENDPOINTS.inventarioMovimientos, { params: limpio });
  return { datos: data.data, meta: data.meta };
};

// { agotados, bajos, productos: [...] }
export const obtenerAlertas = async (limit = 8) => {
  const { data } = await axiosClient.get(ENDPOINTS.inventarioAlertas, { params: { limit } });
  return data.data;
};

// { productos, unidades, totalCosto, totalVenta, utilidadPotencial, porCategoria }
export const obtenerValorizado = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.inventarioValorizado);
  return data.data;
};

// Nombres en español de cada tipo de movimiento
export const TIPOS_MOVIMIENTO = {
  inicial: 'Stock inicial',
  ajuste_entrada: 'Ajuste de entrada',
  ajuste_salida: 'Ajuste de salida',
  entrada_compra: 'Compra',
  salida_venta: 'Venta',
  anulacion_compra: 'Anulación de compra',
  anulacion_venta: 'Anulación de venta',
  devolucion: 'Devolución'
};

export const UNIDADES = {
  und: 'Unidad',
  par: 'Par',
  juego: 'Juego',
  kit: 'Kit',
  litro: 'Litro',
  galon: 'Galón',
  metro: 'Metro',
  caja: 'Caja'
};
