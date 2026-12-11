import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

// Avisa a la app (menú, punto de venta) que algo cambió en los pedidos
export const avisarCambioPedidos = () => window.dispatchEvent(new Event('nexride:pedidos'));

// { activo, pendientes }: si los pedidos a caja están activos y cuántos esperan
export const obtenerEstadoPedidos = async () => (await axiosClient.get(ENDPOINTS.pedidosEstado)).data.data;

export const listarPedidos = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.pedidos, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

export const obtenerPedido = async (id) => (await axiosClient.get(ENDPOINTS.pedido(id))).data.data;

// { clienteId?, observaciones?, items: [{ productoId, presentacionId?, cantidad, precioUnitario?, descuento? }] }
export const enviarPedido = async (pedido) => {
  const { data } = await axiosClient.post(ENDPOINTS.pedidos, pedido);
  avisarCambioPedidos();
  return data.data;
};

// Mismo cuerpo que registrar una venta. Devuelve { venta, mensaje } como registrarVenta
export const cobrarPedido = async (id, venta) => {
  const { data } = await axiosClient.post(ENDPOINTS.pedidoCobrar(id), venta);
  avisarCambioPedidos();
  return { venta: data.data, mensaje: data.message };
};

export const cancelarPedido = async (id, motivo) => {
  const { data } = await axiosClient.patch(ENDPOINTS.pedidoCancelar(id), { motivo });
  avisarCambioPedidos();
  return data.data;
};
