import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { EVENTO_SESION_EXPIRADA } from '../api/axiosClient';
import * as authService from '../modules/auth/services/auth.service';
import { obtenerToken, guardarToken, borrarToken } from '../utils/sesion';
import { useToast } from '../hooks/useToast';

/**
 * Sesión del usuario: quién es, su rol y sus permisos.
 *
 * - Al abrir la app con un token guardado, consulta /auth/perfil para saber si sigue siendo válido.
 * - Si la API responde 401 en cualquier petición (sesión vencida, permisos cambiados, usuario
 *   desactivado), axiosClient emite 'sesion:expirada' y aquí se cierra la sesión.
 * - El login se hace en dos pasos para que la moto alcance a hacer su animación:
 *   `autenticar()` habla con la API y `establecerSesion()` guarda la sesión y abre el panel.
 */

const SIN_SESION = { usuario: null, permisos: new Set() };

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [sesion, setSesion] = useState(SIN_SESION);
  // Mientras se verifica el token guardado no se sabe si hay sesión
  const [verificando, setVerificando] = useState(() => Boolean(obtenerToken()));

  const aplicarPerfil = useCallback(({ usuario, permisos }) => {
    setSesion({ usuario, permisos: new Set(permisos) });
  }, []);

  useEffect(() => {
    if (!obtenerToken()) return;
    let vigente = true;
    authService.obtenerPerfil()
      .then((perfil) => vigente && aplicarPerfil(perfil))
      .catch(() => vigente && borrarToken())
      .finally(() => vigente && setVerificando(false));
    return () => {
      vigente = false;
    };
  }, [aplicarPerfil]);

  useEffect(() => {
    const alExpirar = (evento) => {
      if (!obtenerToken()) return;
      borrarToken();
      setSesion(SIN_SESION);
      toast.aviso(evento.detail?.message || 'Vuelve a iniciar sesión', { titulo: 'Sesión cerrada' });
    };
    window.addEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, alExpirar);
  }, [toast]);

  const autenticar = useCallback(
    (identificador, password) => authService.iniciarSesion(identificador, password),
    []
  );

  const establecerSesion = useCallback(({ token, usuario, permisos }) => {
    guardarToken(token);
    aplicarPerfil({ usuario, permisos });
  }, [aplicarPerfil]);

  const cerrarSesion = useCallback(() => {
    borrarToken();
    setSesion(SIN_SESION);
  }, []);

  // Después de cambiar la contraseña la API entrega un token nuevo
  const actualizarToken = useCallback((token) => guardarToken(token), []);

  // true si tiene al menos uno de los permisos
  const tienePermiso = useCallback((codigos) => {
    const lista = Array.isArray(codigos) ? codigos : [codigos];
    return lista.some((codigo) => sesion.permisos.has(codigo));
  }, [sesion.permisos]);

  const valor = useMemo(() => ({
    usuario: sesion.usuario,
    permisos: sesion.permisos,
    autenticado: Boolean(sesion.usuario),
    verificando,
    autenticar,
    establecerSesion,
    cerrarSesion,
    actualizarPerfil: aplicarPerfil,
    actualizarToken,
    tienePermiso
  }), [sesion, verificando, autenticar, establecerSesion, cerrarSesion, aplicarPerfil, actualizarToken, tienePermiso]);

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
