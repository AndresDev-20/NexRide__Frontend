import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

export const TIPOS_DOCUMENTO = [
  { valor: 'CC', etiqueta: 'Cédula (CC)' },
  { valor: 'NIT', etiqueta: 'NIT' },
  { valor: 'CE', etiqueta: 'Cédula de extranjería (CE)' },
  { valor: 'PP', etiqueta: 'Pasaporte (PP)' },
  { valor: 'TI', etiqueta: 'Tarjeta de identidad (TI)' },
  { valor: 'OTRO', etiqueta: 'Otro' }
];

// Cada cliente trae saldoPendiente. "Consumidor final" no sale salvo con incluirSistema
export const listarClientes = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.clientes, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

// Para buscadores (punto de venta): clientes activos que coinciden con el texto
export const buscarClientes = async (q) => (await listarClientes({ q, activo: 'true', limit: 8 })).datos;

// Con resumen (compras, comprado, última compra), últimas ventas y cuentas por cobrar
export const obtenerCliente = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.cliente(id));
  return data.data;
};

export const crearCliente = async (cliente) => {
  const { data } = await axiosClient.post(ENDPOINTS.clientes, cliente);
  return data.data;
};

export const actualizarCliente = async (id, cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.cliente(id), cambios);
  return data.data;
};
