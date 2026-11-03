import { Outlet } from 'react-router-dom';
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle';
import './AuthLayout.css';

/**
 * Estructura de las pantallas sin sesión (login): fondo de la marca y botón de tema.
 * Cada página arma su propio contenido (el login tiene la escena de la moto y el formulario).
 */
function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-layout__theme">
        <ThemeToggle />
      </div>
      <Outlet />
    </div>
  );
}

export default AuthLayout;
