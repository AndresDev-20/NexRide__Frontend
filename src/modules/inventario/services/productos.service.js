import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';
import { descargarArchivo } from '../../../utils/descargas';
import { hoyBogota } from '../../../utils/fechas';

// Quita los filtros vacíos para no enviar ?marcaId=&estado=
const limpiar = (params = {}) => Object.fromEntries(
  Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
);

export const listarProductos = async (params) => {
  const { data } = await axiosClient.get(ENDPOINTS.productos, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

export const obtenerProducto = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.producto(id));
  return data.data;
};

// Lector de código de barras: busca por código o referencia exactos
export const buscarPorCodigo = async (codigo) => {
  const { data } = await axiosClient.get(ENDPOINTS.productoPorCodigo(codigo));
  return data.data;
};

// Marcas y modelos de moto ya usados: { marcas: [], modelos: [{ marcaMoto, modelo }] }
export const sugerenciasMoto = async (q) => {
  const { data } = await axiosClient.get(ENDPOINTS.sugerenciasMoto, { params: { q } });
  return data.data;
};

export const crearProducto = async (producto) => {
  const { data } = await axiosClient.post(ENDPOINTS.productos, producto);
  return data.data;
};

export const actualizarProducto = async (id, cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.producto(id), cambios);
  return data.data;
};

export const guardarCompatibilidades = async (id, compatibilidades) => {
  const { data } = await axiosClient.put(ENDPOINTS.productoCompatibilidades(id), { compatibilidades });
  return data.data;
};

export const cambiarEstadoProducto = async (id, activo) => {
  const { data } = await axiosClient.patch(ENDPOINTS.productoEstado(id), { activo });
  return data.data;
};

export const subirImagenProducto = async (id, archivo, alProgresar) => {
  const formulario = new FormData();
  formulario.append('imagen', archivo);
  const { data } = await axiosClient.post(ENDPOINTS.productoImagen(id), formulario, {
    onUploadProgress: (e) => e.total && alProgresar?.(Math.round((e.loaded / e.total) * 100))
  });
  return data.data;
};

export const quitarImagenProducto = async (id) => {
  const { data } = await axiosClient.delete(ENDPOINTS.productoImagen(id));
  return data.data;
};

export const eliminarProducto = async (id) => {
  await axiosClient.delete(ENDPOINTS.producto(id));
};

// Descarga el inventario en Excel con los filtros del listado
export const exportarProductos = (filtros) => descargarArchivo(
  ENDPOINTS.productosExportar,
  limpiar({ q: filtros.q, categoriaId: filtros.categoriaId, marcaId: filtros.marcaId, estado: filtros.estado, orden: filtros.orden }),
  `inventario-${hoyBogota()}.xlsx`
);

export const descargarPlantilla = () => descargarArchivo(ENDPOINTS.productosPlantilla, {}, 'plantilla-productos-nexride.xlsx');

// Devuelve { creados, actualizados, categoriasCreadas, marcasCreadas }
export const importarProductos = async (archivo, alProgresar) => {
  const formulario = new FormData();
  formulario.append('archivo', archivo);
  const { data } = await axiosClient.post(ENDPOINTS.productosImportar, formulario, {
    // Importar muchos productos puede tardar (5.000 productos ≈ 40 segundos o más según el servidor)
    timeout: 300000,
    onUploadProgress: (e) => e.total && alProgresar?.(Math.round((e.loaded / e.total) * 100))
  });
  return data.data;
};
