import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

// Cada proveedor trae saldoPendiente y totalCompras
export const listarProveedores = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.proveedores, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

// Para buscadores: proveedores activos que coinciden con el texto
export const buscarProveedores = async (q) => (await listarProveedores({ q, activo: 'true', limit: 8 })).datos;

export const obtenerProveedor = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.proveedor(id));
  return data.data;
};

export const crearProveedor = async (proveedor) => {
  const { data } = await axiosClient.post(ENDPOINTS.proveedores, proveedor);
  return data.data;
};

export const actualizarProveedor = async (id, cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.proveedor(id), cambios);
  return data.data;
};

export const cambiarEstadoProveedor = async (id, activo) => {
  const { data } = await axiosClient.patch(ENDPOINTS.proveedorEstado(id), { activo });
  return data.data;
};

export const eliminarProveedor = async (id) => {
  await axiosClient.delete(ENDPOINTS.proveedor(id));
};

// { proveedor, resumen: { comprado, abonado, saldo, vencido }, cuentas, compras, pagos }
export const obtenerEstadoCuenta = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.proveedorEstadoCuenta(id));
  return data.data;
};
