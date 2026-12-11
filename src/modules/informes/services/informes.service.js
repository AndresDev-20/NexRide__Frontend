import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';
import { descargarArchivo, obtenerArchivo } from '../../../utils/descargas';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null));

// [{ tipo, titulo, descripcion, permiso, permitido, exportar }]
export const obtenerCatalogo = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.informes);
  return data.data;
};

/**
 * Un informe en JSON: { tipo, titulo, descripcion, filtros, resumen, series, tablas }.
 * Filtros: desde, hasta, agrupar (dia, mes, anio), limite.
 */
export const obtenerInforme = async (tipo, filtros = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.informe(tipo), { params: limpiar(filtros) });
  return data.data;
};

// Descarga el informe en Excel o PDF (el nombre del archivo lo pone el backend)
export const descargarInforme = (tipo, filtros, formato) => descargarArchivo(
  ENDPOINTS.informe(tipo),
  limpiar({ ...filtros, formato, descargar: formato === 'pdf' ? 'true' : undefined }),
  `informe-${tipo}.${formato === 'excel' ? 'xlsx' : 'pdf'}`
);

// PDF como Blob para la vista previa
export const obtenerInformePdf = async (tipo, filtros) => (await obtenerArchivo(ENDPOINTS.informe(tipo), limpiar({ ...filtros, formato: 'pdf' }))).blob;
