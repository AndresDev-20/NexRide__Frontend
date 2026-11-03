import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';
import { obtenerArchivo } from '../../../utils/descargas';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

/**
 * Registra una venta. Los totales los calcula el backend.
 * { tipo, clienteId?, items: [{ productoId, cantidad, precioUnitario?, descuento? }],
 *   pagos: [{ metodoPagoId, valor, referencia? }], plazoDias?, observaciones? }
 */
export const registrarVenta = async (venta) => {
  const { data } = await axiosClient.post(ENDPOINTS.ventas, venta);
  return { venta: data.data, mensaje: data.message };
};

// Sin ventas.ver_todas, el backend devuelve solo las del vendedor en sesión
export const listarVentas = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.ventas, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

export const obtenerVenta = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.venta(id));
  return data.data;
};

export const anularVenta = async (id, motivo) => {
  const { data } = await axiosClient.post(ENDPOINTS.ventaAnular(id), { motivo });
  return data.data;
};

// { totales, porVendedor, porMetodo, porFecha } del día, mes o año
export const obtenerResumenVentas = async ({ periodo = 'dia', fecha } = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.ventasResumen, { params: limpiar({ periodo, fecha }) });
  return data.data;
};

// PDF del comprobante como Blob (para la vista previa y para imprimir)
export const obtenerComprobante = async (id, formato) => (await obtenerArchivo(ENDPOINTS.ventaComprobante(id), limpiar({ formato }))).blob;

export const enviarComprobante = async (id, { email, formato } = {}) => {
  const { data } = await axiosClient.post(ENDPOINTS.ventaEnviar(id), limpiar({ email, formato }));
  return data.message;
};

export const PLAZOS_CREDITO = [8, 15, 30];
