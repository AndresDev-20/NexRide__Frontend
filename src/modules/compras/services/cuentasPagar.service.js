import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

/**
 * Filtros: estado (pendiente, parcial, pagada, anulada, abiertas), proveedorId, q,
 * vencidas=true o porVencer=7. Cada cuenta trae su semáforo calculado por el backend.
 */
export const listarCuentasPagar = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.cuentasPorPagar, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

// { porPagar, vencido, porVencer, cuentasAbiertas, cuentasVencidas, cuentasPorVencer, diasPorVencer }
export const obtenerResumenCuentas = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.cuentasPorPagarResumen);
  return data.data;
};

export const obtenerCuentaPagar = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.cuentaPorPagar(id));
  return data.data;
};

// Devuelve la cuenta actualizada (saldo y estado nuevos)
export const registrarPago = async (cuentaId, pago) => {
  const { data } = await axiosClient.post(ENDPOINTS.cuentaPorPagarPagos(cuentaId), pago);
  return { cuenta: data.data, mensaje: data.message };
};

export const anularPago = async (pagoId, motivo) => {
  const { data } = await axiosClient.post(ENDPOINTS.pagoProveedorAnular(pagoId), { motivo });
  return data.data;
};
