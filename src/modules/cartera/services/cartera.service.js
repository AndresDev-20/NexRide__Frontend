import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';
import { descargarArchivo, obtenerArchivo } from '../../../utils/descargas';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

// ---------------------------------------------------------------- cuentas

/**
 * Cuentas por cobrar. Filtros: estado (abiertas, pendiente, parcial, pagada, anulada),
 * semaforo (al_dia, por_vencer, vencida), clienteId, q, desde, hasta. Cada cuenta trae su
 * semáforo calculado por el backend.
 */
export const listarCuentasCobrar = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.cartera, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

// { porCobrar, vencido, porVencer, cuentasAbiertas, clientes, cuentasVencidas, cuentasPorVencer, abonadoHoy, recibosHoy, diasPorVencer }
export const obtenerResumenCartera = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.carteraResumen);
  return data.data;
};

// { total, rangos: [{ rango, etiqueta, cuentas, saldo, porcentaje }] }
export const obtenerEdades = async (clienteId) => {
  const { data } = await axiosClient.get(ENDPOINTS.carteraEdades, { params: limpiar({ clienteId }) });
  return data.data;
};

// Cartera agrupada por cliente. Filtros: q, soloVencidos=true
export const listarCarteraClientes = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.carteraClientes, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

/**
 * Deuda manual (préstamo u otro cobro sin venta).
 * { monto, concepto, plazoDias | fechaVencimiento, salioDeCaja, observaciones? } → { cuenta, mensaje }
 */
export const agregarDeuda = async (clienteId, datos) => {
  const { data } = await axiosClient.post(ENDPOINTS.carteraClienteDeudas(clienteId), datos);
  return { cuenta: data.data, mensaje: data.message };
};

// Anula una deuda manual sin abonos → { cuenta, mensaje }
export const anularDeuda = async (id, motivo) => {
  const { data } = await axiosClient.post(ENDPOINTS.carteraCuentaAnular(id), { motivo });
  return { cuenta: data.data, mensaje: data.message };
};

export const obtenerCuentaCobrar = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.carteraCuenta(id));
  return data.data;
};

// ---------------------------------------------------------------- abonos y recibos

/**
 * Registra un abono y devuelve { recibo, mensaje }.
 * Con `cuentaId` abona a esa cuenta; con `clienteId` es el abono general (se reparte desde la
 * cuenta que vence primero).
 */
export const registrarAbono = async ({ cuentaId, clienteId }, abono) => {
  const ruta = cuentaId ? ENDPOINTS.carteraCuentaAbonos(cuentaId) : ENDPOINTS.carteraClienteAbonos(clienteId);
  const { data } = await axiosClient.post(ruta, limpiar(abono));
  return { recibo: data.data, mensaje: data.message };
};

// Un renglón por recibo. Filtros: clienteId, estado (activo, anulado), desde, hasta, q
export const listarRecibos = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.carteraRecibos, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

export const obtenerRecibo = async (numero) => {
  const { data } = await axiosClient.get(ENDPOINTS.carteraRecibo(numero));
  return data.data;
};

// PDF del recibo como Blob (vista previa e impresión)
export const obtenerReciboPdf = async (numero, formato) => (await obtenerArchivo(ENDPOINTS.carteraReciboPdf(numero), limpiar({ formato }))).blob;

export const anularRecibo = async (numero, motivo) => {
  const { data } = await axiosClient.post(ENDPOINTS.carteraReciboAnular(numero), { motivo });
  return { recibo: data.data, mensaje: data.message };
};

// ---------------------------------------------------------------- estado de cuenta

// { fechaCorte, cliente, totales, edades, cuentas }
export const obtenerEstadoCuenta = async (clienteId, { todas = false } = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.carteraEstadoCuenta(clienteId), { params: limpiar({ todas: todas || undefined }) });
  return data.data;
};

// PDF del estado de cuenta como Blob (para verlo o imprimirlo)
export const obtenerEstadoCuentaPdf = async (clienteId, { todas = false } = {}) => (
  await obtenerArchivo(ENDPOINTS.carteraEstadoCuenta(clienteId), limpiar({ formato: 'pdf', todas: todas || undefined }))
).blob;

export const descargarEstadoCuenta = (clienteId, { todas = false } = {}) => descargarArchivo(
  ENDPOINTS.carteraEstadoCuenta(clienteId),
  limpiar({ formato: 'pdf', todas: todas || undefined, descargar: 'true' }),
  'estado-de-cuenta.pdf'
);
