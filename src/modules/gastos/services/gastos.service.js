import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

// ---------------------------------------------------------------- gastos

/**
 * Filtros: estado (abiertos, pendiente, vencido, pagado, anulado), categoriaId, desde, hasta
 * (fecha del gasto), proximos=N (sin pagar que vencen en N días), recurrentes=true, q.
 * Cada gasto trae su semáforo calculado por el backend.
 */
export const listarGastos = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.gastos, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

// { porPagar, abiertos, vencido, vencidos, porVencer, porVencerCuenta, pagadoMes, pagadosMes, recurrentes, diasPorVencer }
export const obtenerResumenGastos = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.gastosResumen);
  return data.data;
};

// { periodo, desde, hasta, total, categorias: [{ categoriaId, nombre, total, pagado, pendiente, gastos, porcentaje }] }
export const obtenerGastosPorCategoria = async ({ periodo = 'mes', fecha } = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.gastosPorCategoria, { params: limpiar({ periodo, fecha }) });
  return data.data;
};

export const obtenerGasto = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.gasto(id));
  return data.data;
};

// Devuelven { gasto, mensaje }
export const crearGasto = async (gasto) => {
  const { data } = await axiosClient.post(ENDPOINTS.gastos, gasto);
  return { gasto: data.data, mensaje: data.message };
};

export const actualizarGasto = async (id, cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.gasto(id), cambios);
  return { gasto: data.data, mensaje: data.message };
};

// pago = { metodoPagoId, referencia, fechaPago, desdeCaja }
export const pagarGasto = async (id, pago) => {
  const { data } = await axiosClient.post(ENDPOINTS.gastoPagar(id), limpiar(pago));
  return { gasto: data.data, mensaje: data.message };
};

export const anularGasto = async (id, motivo) => {
  const { data } = await axiosClient.post(ENDPOINTS.gastoAnular(id), { motivo });
  return { gasto: data.data, mensaje: data.message };
};

export const eliminarGasto = async (id) => {
  const { data } = await axiosClient.delete(ENDPOINTS.gasto(id));
  return data.message;
};

export const cambiarRecurrencia = async (id, recurrente) => {
  const { data } = await axiosClient.patch(ENDPOINTS.gastoRecurrencia(id), { recurrente });
  return { gasto: data.data, mensaje: data.message };
};

// ---------------------------------------------------------------- categorías

// Sin paginar (son pocas). Cada una trae totalGastos
export const listarCategoriasGasto = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.categoriasGasto, { params: limpiar(params) });
  return data.data;
};

export const crearCategoriaGasto = async (categoria) => {
  const { data } = await axiosClient.post(ENDPOINTS.categoriasGasto, categoria);
  return { categoria: data.data, mensaje: data.message };
};

export const actualizarCategoriaGasto = async (id, cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.categoriaGasto(id), cambios);
  return { categoria: data.data, mensaje: data.message };
};

export const cambiarEstadoCategoriaGasto = async (id, activa) => {
  const { data } = await axiosClient.patch(ENDPOINTS.categoriaGastoEstado(id), { activa });
  return { categoria: data.data, mensaje: data.message };
};
