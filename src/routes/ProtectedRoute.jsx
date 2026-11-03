import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Loader from '../components/Loader/Loader';
import { useAuth } from '../hooks/useAuth';

/**
 * Exige sesión. Sin sesión manda al login y recuerda a dónde iba la persona
 * para devolverla ahí después de entrar.
 */
function ProtectedRoute() {
  const { autenticado, verificando } = useAuth();
  const location = useLocation();

  if (verificando) return <Loader pantallaCompleta texto="Verificando tu sesión…" />;

  if (!autenticado) {
    return <Navigate to="/login" replace state={{ desde: location.pathname + location.search }} />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
