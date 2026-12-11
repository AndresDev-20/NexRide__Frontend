import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';
import { descargarArchivo } from '../../../utils/descargas';

// Conteos de inventario (toma física). Ver Backend/docs/backend/conteos.md

const limpiar = (params = {}) => Object.fromEntries(
  Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
);

export const listarConteos = async (params) => {
  const { data } = await axiosClient.get(ENDPOINTS.conteos, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

// Conteo con `resumen`: { total, contados, sinContar, entradas, salidas, sinCambio }
export const obtenerConteo = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.conteo(id));
  return data.data;
};

// { id, estado: 'todos'|'contados'|'sin_contar'|'con_diferencia', q, page }
export const listarProductosConteo = async ({ id, ...params }) => {
  const { data } = await axiosClient.get(ENDPOINTS.conteoProductos(id), { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

export const crearConteo = async (datos) => {
  const { data } = await axiosClient.post(ENDPOINTS.conteos, datos);
  return data.data;
};

// Producto por código (de barras, de caja o referencia) con lo que ya se contó
export const buscarCodigoConteo = async (id, codigo) => {
  const { data } = await axiosClient.get(ENDPOINTS.conteoBuscar(id), { params: { codigo } });
  return data.data;
};

/**
 * Guarda lo contado de un producto.
 * { productoId | codigo, cantidad, modo: 'fijar' | 'sumar' } → { productoId, nombre, cantidad, stockSistema, diferencia, presentacion }
 */
export const guardarLineaConteo = async (id, linea) => {
  const { data } = await axiosClient.put(ENDPOINTS.conteoLineas(id), linea);
  return data.data;
};

export const quitarLineaConteo = async (id, productoId) => {
  await axiosClient.delete(ENDPOINTS.conteoLinea(id, productoId));
};

export const descargarExcelConteo = (conteo) => descargarArchivo(ENDPOINTS.conteoExcel(conteo.id), {}, `conteo-${conteo.numero}.xlsx`);

export const subirExcelConteo = async (id, archivo) => {
  const formulario = new FormData();
  formulario.append('archivo', archivo);
  const { data } = await axiosClient.post(ENDPOINTS.conteoExcel(id), formulario, { timeout: 120000 });
  return data.data;
};

// Aplicar muchos productos puede tardar (5.000 ≈ 30 segundos o más según el servidor)
export const aplicarConteo = async (id) => {
  const { data } = await axiosClient.post(ENDPOINTS.conteoAplicar(id), null, { timeout: 300000 });
  return data.data;
};

export const cancelarConteo = async (id, motivo) => {
  const { data } = await axiosClient.post(ENDPOINTS.conteoCancelar(id), { motivo: motivo || null });
  return data.data;
};

export const ESTADOS_CONTEO = {
  abierto: { etiqueta: 'Abierto', variante: 'primary' },
  aplicado: { etiqueta: 'Aplicado', variante: 'success' },
  cancelado: { etiqueta: 'Cancelado', variante: 'neutral' }
};

// "Categoría Frenos · ubicación Estante A" o "Todo el inventario"
export const textoAlcance = (conteo) => {
  const partes = [];
  if (conteo.categoria) partes.push(`Categoría ${conteo.categoria.nombre}`);
  if (conteo.ubicacion) partes.push(`Ubicación ${conteo.ubicacion}…`);
  return partes.length ? partes.join(' · ') : 'Todo el inventario';
};
