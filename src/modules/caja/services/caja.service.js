import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';
import { descargarArchivo } from '../../../utils/descargas';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

/**
 * Estado de la caja: { caja, parametros, turno (con totales en vivo) | null, ultimoTurno,
 * turnosPorConfirmar, denominaciones: { billetes, monedas } }
 */
export const obtenerEstadoCaja = async (cajaId) => {
  const { data } = await axiosClient.get(ENDPOINTS.cajaActual, { params: limpiar({ cajaId }) });
  return data.data;
};

export const abrirCaja = async ({ montoInicial, observaciones, cajaId } = {}) => {
  const { data } = await axiosClient.post(ENDPOINTS.cajaAbrir, limpiar({ montoInicial, observaciones, cajaId }));
  return { turno: data.data, mensaje: data.message };
};

export const obtenerTurno = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.cajaTurno(id));
  return data.data;
};

export const listarTurnos = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.cajaTurnos, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

// Ingreso o retiro manual: { tipo: 'ingreso' | 'egreso', monto, concepto }
export const registrarMovimientoCaja = async (turnoId, movimiento) => {
  const { data } = await axiosClient.post(ENDPOINTS.cajaTurnoMovimientos(turnoId), movimiento);
  return data.data;
};

export const anularMovimientoCaja = async (id, motivo) => {
  const { data } = await axiosClient.post(ENDPOINTS.cajaMovimientoAnular(id), { motivo });
  return data.data;
};

// Arqueo: { montoContado } o { conteo: { "50000": 2, ... } }, más observaciones
export const cerrarTurno = async (id, arqueo) => {
  const { data } = await axiosClient.post(ENDPOINTS.cajaTurnoCerrar(id), arqueo);
  return data.data;
};

// El administrador confirma; puede corregir el conteo (obligatorio si el cierre fue automático)
export const confirmarTurno = async (id, arqueo = {}) => {
  const { data } = await axiosClient.post(ENDPOINTS.cajaTurnoConfirmar(id), arqueo);
  return data.data;
};

// { periodo, desde, hasta, resumen, grupos, turnos }
export const obtenerCuadre = async ({ periodo, fecha }) => {
  const { data } = await axiosClient.get(ENDPOINTS.cajaCuadre, { params: limpiar({ periodo, fecha }) });
  return data.data;
};

export const exportarCuadre = ({ periodo, fecha }) => descargarArchivo(ENDPOINTS.cajaCuadreExportar, limpiar({ periodo, fecha }), 'cuadre-caja.xlsx');
