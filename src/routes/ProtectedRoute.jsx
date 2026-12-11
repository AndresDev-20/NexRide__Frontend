import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Loader from '../components/Loader/Loader';
import { useAuth } from '../hooks/useAuth';
import PasswordTemporalPage from '../modules/auth/pages/PasswordTemporalPage';

/**
 * Exige sesión. Sin sesión manda al login y recuerda a dónde iba la persona
 * para devolverla ahí después de entrar.
 * - Con una contraseña temporal solo se ve la pantalla para cambiarla.
 * - El superadmin de Nexoon vive en /plataforma (el panel de Nexoon). En modo soporte ve el
 *   almacén como cualquier usuario, con el aviso de soporte arriba.
 * - Nadie más puede abrir /plataforma.
 */
function ProtectedRoute() {
  const { autenticado, verificando, debeCambiarPassword, esAdminPlataforma, soporte } = useAuth();
  const location = useLocation();

  if (verificando) return <Loader pantallaCompleta texto="Verificando tu sesión…" />;

  if (!autenticado) {
    return <Navigate to="/login" replace state={{ desde: location.pathname + location.search }} />;
  }

  if (debeCambiarPassword) return <PasswordTemporalPage />;

  const enPanel = location.pathname === '/plataforma' || location.pathname.startsWith('/plataforma/');
  if (esAdminPlataforma && !soporte && !enPanel) return <Navigate to="/plataforma" replace />;
  if ((!esAdminPlataforma || soporte) && enPanel) return <Navigate to="/" replace />;

  return <Outlet />;
}

export default ProtectedRoute;
