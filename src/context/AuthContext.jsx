import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  EVENTO_SESION_EXPIRADA, EVENTO_SESION_RENOVADA, EVENTO_DEBE_CAMBIAR_PASSWORD, EVENTO_SOPORTE_TERMINADO
} from '../api/axiosClient';
import * as authService from '../modules/auth/services/auth.service';
import * as plataformaService from '../modules/plataforma/services/plataforma.service';
import { obtenerToken, guardarToken, borrarToken, guardarTokenSoporte } from '../utils/sesion';
import { useToast } from '../hooks/useToast';
import { useNegocio } from '../hooks/useNegocio';

/**
 * Sesión del usuario: quién es, con qué empresa trabaja, su rol y sus permisos.
 *
 * - El access token vive solo en memoria (utils/sesion.js). Al abrir o recargar la app se pide
 *   uno nuevo con la cookie httpOnly del refresh token (POST /auth/refresh). Si no hay cookie
 *   válida, no hay sesión y se muestra el login.
 * - Cuando el token vence, axiosClient lo renueva solo y avisa con 'sesion:renovada': aquí se
 *   actualizan la empresa y los permisos (por si el administrador los cambió).
 * - Si la sesión ya no se puede renovar, axiosClient emite 'sesion:expirada' y aquí se cierra.
 * - El login se hace en dos pasos para que la moto alcance a hacer su animación:
 *   `autenticar()` habla con la API y `establecerSesion()` guarda la sesión y abre el panel.
 * - Multiempresa: `empresa` es la empresa actual y `empresas` la lista para el selector.
 *   Cambiar de empresa recarga la app para que no quede nada de la empresa anterior en pantalla.
 * - Superadmin de Nexoon: `usuario.esAdminPlataforma` y sin empresa (ve el Panel Nexoon).
 * - Modo soporte: el superadmin trabaja dentro de un almacén. Mientras dure, `empresa` y
 *   `permisos` son los del almacén (todos los permisos) y `soporte` trae la sesión (motivo,
 *   vencimiento). Su token vive aparte (utils/sesion.js) y no se renueva: al cerrarse o vencer,
 *   axiosClient avisa con 'soporte:terminado' y se vuelve al panel. Al recargar la página se
 *   recupera con GET /plataforma/soporte/actual.
 */

const SIN_SESION = { usuario: null, empresa: null, permisos: new Set(), plan: null };

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const toast = useToast();
  const { actualizarNegocio } = useNegocio();
  const [sesion, setSesion] = useState(SIN_SESION);
  const [empresas, setEmpresas] = useState([]);
  // Al abrir la app no se sabe si hay sesión hasta que responde /auth/refresh
  const [verificando, setVerificando] = useState(true);
  // Modo soporte: { sesion, empresa, permisos } o null
  const [soporte, setSoporte] = useState(null);

  // plan: { codigo, nombre, modulos, limites, uso } del almacén (null para el superadmin)
  const aplicarSesion = useCallback(({ usuario, empresa = null, permisos = [], plan = null }) => {
    setSesion({ usuario, empresa, permisos: new Set(permisos), plan });
  }, []);

  const aplicarSoporte = useCallback(({ token, ...datos }) => {
    guardarTokenSoporte(token);
    setSoporte(datos);
  }, []);

  const quitarSoporte = useCallback(() => {
    guardarTokenSoporte(null);
    setSoporte(null);
  }, []);

  const limpiarSesion = useCallback(() => {
    borrarToken();
    guardarTokenSoporte(null);
    setSoporte(null);
    setSesion(SIN_SESION);
    setEmpresas([]);
  }, []);

  // Al abrir la app: ¿hay una sesión viva en la cookie? Si es el superadmin, ¿estaba en soporte?
  useEffect(() => {
    let vigente = true;
    authService.renovar()
      .then(async (datos) => {
        if (!vigente) return;
        aplicarSesion(datos);
        if (datos.usuario?.esAdminPlataforma) {
          const abierta = await plataformaService.soporteActual().catch(() => null);
          if (vigente && abierta) aplicarSoporte(abierta);
        }
      })
      .catch(() => vigente && borrarToken())
      .finally(() => vigente && setVerificando(false));
    return () => {
      vigente = false;
    };
  }, [aplicarSesion, aplicarSoporte]);

  const enSoporte = Boolean(soporte && sesion.usuario?.esAdminPlataforma);
  const empresaVisible = enSoporte ? soporte.empresa : sesion.empresa;

  // El nombre y el logo que se ven en el panel son los de la empresa actual
  useEffect(() => {
    if (empresaVisible) {
      actualizarNegocio({ nombreNegocio: empresaVisible.nombre, logoUrl: empresaVisible.logoUrl });
    }
  }, [empresaVisible, actualizarNegocio]);

  // Lista de empresas para el selector (solo usuarios de almacén que ya pueden trabajar)
  const puedeListarEmpresas = Boolean(sesion.usuario && sesion.empresa && !sesion.usuario.debeCambiarPassword);
  useEffect(() => {
    if (!puedeListarEmpresas) return undefined;
    let vigente = true;
    authService.listarEmpresas()
      .then((lista) => vigente && setEmpresas(lista))
      .catch(() => vigente && setEmpresas([]));
    return () => {
      vigente = false;
    };
  }, [puedeListarEmpresas, sesion.empresa?.uuid]);

  useEffect(() => {
    const alRenovar = (evento) => aplicarSesion(evento.detail);
    const alExpirar = (evento) => {
      if (!obtenerToken()) return;
      limpiarSesion();
      toast.aviso(evento.detail?.message || 'Vuelve a iniciar sesión', { titulo: 'Sesión cerrada' });
    };
    const alPedirCambioPassword = () => {
      setSesion((actual) => (actual.usuario
        ? { ...actual, usuario: { ...actual.usuario, debeCambiarPassword: true } }
        : actual));
    };
    const alTerminarSoporte = (evento) => {
      quitarSoporte();
      toast.aviso(evento.detail?.message || 'El modo soporte terminó', { titulo: 'Volviste al panel de Nexoon' });
    };
    window.addEventListener(EVENTO_SOPORTE_TERMINADO, alTerminarSoporte);
    window.addEventListener(EVENTO_SESION_RENOVADA, alRenovar);
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    window.addEventListener(EVENTO_DEBE_CAMBIAR_PASSWORD, alPedirCambioPassword);
    return () => {
      window.removeEventListener(EVENTO_SOPORTE_TERMINADO, alTerminarSoporte);
      window.removeEventListener(EVENTO_SESION_RENOVADA, alRenovar);
      window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
      window.removeEventListener(EVENTO_DEBE_CAMBIAR_PASSWORD, alPedirCambioPassword);
    };
  }, [toast, aplicarSesion, limpiarSesion, quitarSoporte]);

  const autenticar = useCallback(
    (identificador, password) => authService.iniciarSesion(identificador, password),
    []
  );

  // Recibe la sesión completa ({ token, usuario, empresa, permisos }) del login, del cambio de
  // contraseña o del cambio de empresa
  const establecerSesion = useCallback(({ token, ...datos }) => {
    guardarToken(token);
    aplicarSesion(datos);
  }, [aplicarSesion]);

  // Cierra la sesión de este equipo. Si el servidor no responde, igual se cierra aquí
  const cerrarSesion = useCallback(() => {
    if (soporte) plataformaService.salirSoporte(soporte.sesion.id).catch(() => {});
    authService.cerrarSesion().catch(() => {});
    limpiarSesion();
  }, [limpiarSesion, soporte]);

  // Entra a un almacén en modo soporte ({ empresaUuid, motivo, minutos }). ProtectedRoute
  // lleva al inicio del almacén en cuanto cambia el estado
  const entrarSoporte = useCallback(async (datos) => {
    aplicarSoporte(await plataformaService.iniciarSoporte(datos));
  }, [aplicarSoporte]);

  // Sale del modo soporte (se pide con el token del panel) y vuelve al panel
  const salirSoporte = useCallback(async () => {
    if (!soporte) return;
    try {
      await plataformaService.salirSoporte(soporte.sesion.id);
    } finally {
      quitarSoporte();
    }
  }, [soporte, quitarSoporte]);

  const cerrarTodasLasSesiones = useCallback(async () => {
    await authService.cerrarTodasLasSesiones();
    limpiarSesion();
  }, [limpiarSesion]);

  // Cambia de empresa y recarga la app: al volver a abrir, /auth/refresh trae la empresa nueva
  const cambiarEmpresa = useCallback(async (empresaUuid) => {
    const nueva = await authService.cambiarEmpresa(empresaUuid);
    guardarToken(nueva.token);
    window.location.assign('/');
  }, []);

  // En soporte se ven los permisos del almacén (todos) y el rol "Soporte Nexoon"
  const permisosSoporte = useMemo(() => new Set(soporte?.permisos ?? []), [soporte]);
  const permisos = enSoporte ? permisosSoporte : sesion.permisos;
  const plan = enSoporte ? soporte.plan ?? null : sesion.plan;
  const usuario = useMemo(() => (enSoporte && sesion.usuario
    ? { ...sesion.usuario, rol: { nombre: 'Soporte Nexoon', esAdmin: true } }
    : sesion.usuario), [enSoporte, sesion.usuario]);

  // true si tiene al menos uno de los permisos
  const tienePermiso = useCallback((codigos) => {
    const lista = Array.isArray(codigos) ? codigos : [codigos];
    return lista.some((codigo) => permisos.has(codigo));
  }, [permisos]);

  const valor = useMemo(() => ({
    usuario,
    empresa: empresaVisible,
    empresas,
    permisos,
    soporte: enSoporte ? soporte : null,
    plan,
    entrarSoporte,
    salirSoporte,
    autenticado: Boolean(sesion.usuario),
    esAdminPlataforma: Boolean(sesion.usuario?.esAdminPlataforma),
    debeCambiarPassword: Boolean(sesion.usuario?.debeCambiarPassword),
    verificando,
    autenticar,
    establecerSesion,
    cerrarSesion,
    cerrarTodasLasSesiones,
    cambiarEmpresa,
    actualizarPerfil: aplicarSesion,
    tienePermiso
  }), [
    sesion, usuario, empresaVisible, empresas, permisos, plan, enSoporte, soporte, entrarSoporte, salirSoporte, verificando,
    autenticar, establecerSesion, cerrarSesion, cerrarTodasLasSesiones, cambiarEmpresa, aplicarSesion, tienePermiso
  ]);

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
