import { Outlet } from 'react-router-dom';
import SinPermisoPage from '../modules/sistema/pages/SinPermisoPage';
import PlanNoIncluyePage from '../modules/sistema/pages/PlanNoIncluyePage';
import { useAuth } from '../hooks/useAuth';
import { moduloFueraDelPlan } from '../utils/permisos';

/**
 * Exige un permiso (o al menos uno de la lista). Va dentro de ProtectedRoute.
 *   { element: <PermissionRoute permiso={PERMISOS.USUARIOS_VER} />, children: [...] }
 * Sin el permiso muestra "Sin permiso" dentro del panel. Si es porque el plan del almacén
 * no incluye ese módulo, lo dice así ("Tu plan no incluye Cartera").
 */
function PermissionRoute({ permiso, children }) {
  const { tienePermiso, plan } = useAuth();

  if (!tienePermiso(permiso)) {
    const modulo = moduloFueraDelPlan(permiso, plan);
    return modulo ? <PlanNoIncluyePage modulo={modulo} plan={plan?.nombre} /> : <SinPermisoPage />;
  }

  return children ?? <Outlet />;
}

export default PermissionRoute;
