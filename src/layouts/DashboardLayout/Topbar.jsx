import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import Avatar from '../../components/Avatar/Avatar';
import Dropdown from '../../components/Dropdown/Dropdown';
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle';
import CampanaAlertas from '../../modules/alertas/components/CampanaAlertas/CampanaAlertas';
import SelectorEmpresa from './SelectorEmpresa';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import './Topbar.css';

/**
 * Barra superior: botón de menú (móvil), título de la página, selector de empresa (si tiene
 * varias), campana de alertas, cambio de tema y el menú del usuario (Mi perfil, Cerrar sesión).
 */
function Topbar({ titulo, onAbrirMenu, mostrarBotonMenu }) {
  const { usuario, cerrarSesion } = useAuth();
  const toast = useToast();
  const navegar = useNavigate();

  const salir = () => {
    cerrarSesion();
    toast.info('Cerraste sesión. ¡Hasta pronto!');
  };

  return (
    <header className="topbar">
      <div className="topbar__start">
        {mostrarBotonMenu && (
          <button type="button" className="topbar__menu" onClick={onAbrirMenu} aria-label="Abrir menú">
            <Icon nombre="menu" tamano={22} />
          </button>
        )}
        <p className="topbar__title">{titulo}</p>
      </div>

      <div className="topbar__end">
        <SelectorEmpresa />
        <CampanaAlertas />
        <ThemeToggle />
        <Dropdown
          disparador={(props) => (
            <button type="button" className="topbar__user" aria-label="Menú de mi cuenta" {...props}>
              <Avatar nombre={usuario?.nombre} />
              <span className="topbar__user-text">
                <span className="topbar__user-name">{usuario?.nombre}</span>
                <span className="topbar__user-role">{usuario?.rol?.nombre}</span>
              </span>
              <Icon nombre="chevron-down" tamano={16} className="topbar__chevron" />
            </button>
          )}
          encabezado={(
            <div className="topbar__account">
              <span className="topbar__account-name">{usuario?.nombre}</span>
              <span className="topbar__account-email">{usuario?.email}</span>
            </div>
          )}
          opciones={[
            { etiqueta: 'Mi perfil', icono: 'user', onClick: () => navegar('/perfil') },
            { separador: true },
            { etiqueta: 'Cerrar sesión', icono: 'logout', peligro: true, onClick: salir }
          ]}
        />
      </div>
    </header>
  );
}

export default Topbar;
