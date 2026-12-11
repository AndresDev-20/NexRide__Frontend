import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

// Panel de Nexoon: todo lo que hace el superadmin sobre los almacenes

const limpiarParametros = (params = {}) => Object.fromEntries(
  Object.entries(params).filter(([, valor]) => valor !== '' && valor !== undefined && valor !== null)
);

const E = ENDPOINTS.plataforma;

// { empresas, usuarios, servidor, masEspacio, porPlan, sinActividad, ingresosFallidosSemana, soporteAbierto }
export const obtenerResumen = async () => {
  const { data } = await axiosClient.get(E.resumen);
  return data.data;
};

export const listarEmpresas = async (params) => {
  const { data } = await axiosClient.get(E.empresas, { params: limpiarParametros(params) });
  return { datos: data.data, meta: data.meta };
};

export const obtenerEmpresa = async (uuid) => {
  const { data } = await axiosClient.get(E.empresa(uuid));
  return data.data;
};

// Devuelve { empresa, admin: { usuario, email, nuevo, passwordTemporal } }
export const crearEmpresa = async (datos) => {
  const { data } = await axiosClient.post(E.empresas, datos);
  return { ...data.data, message: data.message };
};

export const editarEmpresa = async (uuid, datos) => {
  const { data } = await axiosClient.put(E.empresa(uuid), datos);
  return data.data;
};

export const suspenderEmpresa = async (uuid, motivo) => {
  const { data } = await axiosClient.post(E.suspender(uuid), { motivo });
  return data.data;
};

export const reactivarEmpresa = async (uuid) => {
  const { data } = await axiosClient.post(E.reactivar(uuid));
  return data.data;
};

// Devuelve { nombre, usuario, email, passwordTemporal }
export const restablecerAdmin = async (uuid, usuarioId) => {
  const { data } = await axiosClient.post(E.restablecerAdmin(uuid), usuarioId ? { usuarioId } : {});
  return data.data;
};

// Planes activos (para escoger uno)
export const listarPlanes = async () => {
  const { data } = await axiosClient.get(E.planes);
  return data.data;
};

// Todos los planes (también los inactivos) y los módulos que se pueden escoger: { planes, modulos }
export const listarTodosLosPlanes = async () => {
  const { data } = await axiosClient.get(E.planes, { params: { todos: true } });
  return { planes: data.data, modulos: data.meta.modulos };
};

// { codigo, nombre, descripcion, limites: { usuarios, cajas, productos }, modulos (null = todos), destacado, activo }
export const crearPlan = async (plan) => {
  const { data } = await axiosClient.post(E.planes, plan);
  return data.data;
};

export const editarPlan = async (codigo, cambios) => {
  const { data } = await axiosClient.put(E.planPorCodigo(codigo), cambios);
  return data.data;
};

// Uso del servidor: { equipo, espacio, empresas, historial, medidoEn }. refrescar = medir de nuevo ya
export const obtenerServidor = async (refrescar = false) => {
  const { data } = await axiosClient.get(E.servidor, { params: refrescar ? { refrescar: true } : {} });
  return data.data;
};

export const cambiarPlan = async (uuid, planCodigo, observaciones) => {
  const { data } = await axiosClient.put(E.plan(uuid), { planCodigo, observaciones });
  return data.data;
};

// ---------------------------------------------------------------- modo soporte

// Devuelve { token, sesion, empresa, permisos }
export const iniciarSoporte = async ({ empresaUuid, motivo, minutos }) => {
  const { data } = await axiosClient.post(E.soporte, { empresaUuid, motivo, minutos: Number(minutos) });
  return data.data;
};

// La sesión de soporte abierta (con un token nuevo) o null
export const soporteActual = async () => {
  const { data } = await axiosClient.get(E.soporteActual);
  return data.data;
};

export const salirSoporte = async (id) => {
  const { data } = await axiosClient.post(E.salirSoporte(id));
  return data.data;
};

export const listarSoporte = async (params) => {
  const { data } = await axiosClient.get(E.soporte, { params: limpiarParametros(params) });
  return { datos: data.data, meta: data.meta };
};
