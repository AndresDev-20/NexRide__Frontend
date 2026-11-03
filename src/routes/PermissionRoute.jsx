import { Outlet } from 'react-router-dom';
import SinPermisoPage from '../modules/sistema/pages/SinPermisoPage';
import { useAuth } from '../hooks/useAuth';

/**
 * Exige un permiso (o al menos uno de la lista). Va dentro de ProtectedRoute.
 *   { element: <PermissionRoute permiso={PERMISOS.USUARIOS_VER} />, children: [...] }
 * Sin el permiso muestra la página "Sin permiso" dentro del panel.
 */
function PermissionRoute({ permiso, children }) {
  const { tienePermiso } = useAuth();

  if (!tienePermiso(permiso)) return <SinPermisoPage />;

  return children ?? <Outlet />;
}

export default PermissionRoute;
