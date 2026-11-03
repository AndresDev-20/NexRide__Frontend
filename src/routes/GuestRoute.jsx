import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Loader from '../components/Loader/Loader';
import { useAuth } from '../hooks/useAuth';

/**
 * Pantallas solo para quien NO tiene sesión (login).
 * Con sesión manda a la página que la persona intentaba abrir antes del login
 * (ProtectedRoute la guarda en state.desde), o al inicio.
 */
function GuestRoute() {
  const { autenticado, verificando } = useAuth();
  const location = useLocation();

  if (verificando) return <Loader pantallaCompleta texto="Verificando tu sesión…" />;
  if (autenticado) return <Navigate to={location.state?.desde || '/'} replace />;

  return <Outlet />;
}

export default GuestRoute;
