import { useAuth } from './useAuth';

/**
 * true si el usuario tiene el permiso (o al menos uno de la lista).
 *   const puedeCrear = usePermiso(PERMISOS.USUARIOS_CREAR);
 *   {puedeCrear && <Button>Nuevo</Button>}
 * Solo esconde cosas en pantalla: la seguridad real está en el backend.
 */
export function usePermiso(codigos) {
  return useAuth().tienePermiso(codigos);
}
