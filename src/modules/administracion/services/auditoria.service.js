import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';
import { descargarArchivo } from '../../../utils/descargas';
import { hoyBogota } from '../../../utils/fechas';

const limpiar = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null && v !== false));

/**
 * Historial de acciones, del más reciente al más antiguo.
 * Filtros: desde, hasta, usuarioId, modulo, accion, tipo (crear|editar|peligro|dinero|seguridad),
 * entidad + entidadId (historial de un registro), delicadas=true, q, page, limit.
 * Cada fila trae la frase lista: "anuló la venta CV-000128", el actor, la IP y el dispositivo.
 */
export const listarAuditoria = async (params = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.auditoria, { params: limpiar(params) });
  return { datos: data.data, meta: data.meta };
};

// Un registro con { cambios: [{ campo, etiqueta, antes, despues }], camposCreados, camposEliminados, datos… }
export const obtenerRegistroAuditoria = async (id) => {
  const { data } = await axiosClient.get(ENDPOINTS.auditoriaRegistro(id));
  return data.data;
};

// { hoy, usuariosHoy, semana, delicadasSemana, fallidosSemana, porDia, porModulo, porTipo, porUsuario }
export const obtenerResumenAuditoria = async (dias = 30) => {
  const { data } = await axiosClient.get(ENDPOINTS.auditoriaResumen, { params: { dias } });
  return data.data;
};

// { modulos, acciones, entidades, usuarios } para los filtros
export const obtenerOpcionesAuditoria = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.auditoriaOpciones);
  return data.data;
};

// Excel con los mismos filtros (sin la página)
export const exportarAuditoria = (filtros = {}) => descargarArchivo(
  ENDPOINTS.auditoriaExportar,
  limpiar({ ...filtros, page: '', limit: '' }),
  `auditoria-${hoyBogota()}.xlsx`
);
