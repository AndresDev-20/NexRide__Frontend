import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import Logo from '../../components/Logo/Logo';
import Badge from '../../components/Badge/Badge';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useBloquearScroll } from '../../hooks/useBloquearScroll';
import { useAuth } from '../../hooks/useAuth';
import { useNegocio } from '../../hooks/useNegocio';
import Avatar from '../../components/Avatar/Avatar';
import { cx } from '../../utils/clases';
import { menuSegunPermisos, itemActivo } from './menu';
import './Sidebar.css';

/**
 * Menú lateral.
 * - Laptop en adelante: fijo a la izquierda y colapsable (solo íconos).
 * - Móvil y tablet: drawer que entra desde la izquierda con fondo oscuro.
 */
function Sidebar({ colapsado, onAlternarColapso, abiertoMovil, onCerrarMovil, esEscritorio }) {
  const { pathname } = useLocation();
  const panel = useRef(null);
  const { tienePermiso } = useAuth();
  const { nombreNegocio, logo } = useNegocio();
  const menu = menuSegunPermisos(tienePermiso);
  const drawerActivo = abiertoMovil && !esEscritorio;

  useFocusTrap(panel, drawerActivo);
  useBloquearScroll(drawerActivo);

  useEffect(() => {
    if (!drawerActivo) return undefined;
    const alPresionar = (evento) => {
      if (evento.key === 'Escape') onCerrarMovil();
    };
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [drawerActivo, onCerrarMovil]);

  // En el drawer siempre se ven los textos, aunque en escritorio esté colapsado
  const mostrarCompacto = colapsado && esEscritorio;

  return (
    <>
      <div
        className={cx('sidebar-backdrop', drawerActivo && 'sidebar-backdrop--visible')}
        onClick={onCerrarMovil}
        aria-hidden="true"
      />
      <aside
        ref={panel}
        className={cx('sidebar', mostrarCompacto && 'sidebar--collapsed', abiertoMovil && 'sidebar--open')}
        aria-label="Menú principal"
        tabIndex={-1}
        inert={!esEscritorio && !abiertoMovil ? true : undefined}
      >
        <div className="sidebar__brand">
          <Logo soloIcono={mostrarCompacto} tamano="sm" />
          {!esEscritorio && (
            <button type="button" className="sidebar__close" onClick={onCerrarMovil} aria-label="Cerrar menú">
              <Icon nombre="close" tamano={20} />
            </button>
          )}
        </div>

        {/* Negocio: logo (o iniciales) y nombre. Colapsado solo se ve el logo */}
        <div className="sidebar__business" title={mostrarCompacto ? nombreNegocio : undefined}>
          {logo
            ? <img src={logo} alt="" className="sidebar__business-logo" />
            : <Avatar nombre={nombreNegocio} tamano="sm" />}
          <span className="sidebar__business-name">{nombreNegocio}</span>
        </div>

        <nav className="sidebar__nav">
          {menu.map(({ seccion, items }) => (
            <div key={seccion} className="sidebar__section">
              <p className="sidebar__section-title">{seccion}</p>
              <ul className="sidebar__list">
                {items.map((item) => (
                  <li key={item.ruta}>
                    {item.pronto ? (
                      <span
                        className="sidebar__link sidebar__link--disabled"
                        title={mostrarCompacto ? `${item.titulo} (próximamente)` : 'Próximamente'}
                        aria-disabled="true"
                      >
                        <Icon nombre={item.icono} tamano={20} className="sidebar__icon" />
                        <span className="sidebar__label">{item.titulo}</span>
                        <Badge className="sidebar__soon">Pronto</Badge>
                      </span>
                    ) : (
                      <NavLink
                        to={item.ruta}
                        end={item.ruta === '/'}
                        className={({ isActive }) => cx('sidebar__link', itemActivo(item, isActive, pathname) && 'sidebar__link--active')}
                        title={mostrarCompacto ? item.titulo : undefined}
                        onClick={onCerrarMovil}
                      >
                        <Icon nombre={item.icono} tamano={20} className="sidebar__icon" />
                        <span className="sidebar__label">{item.titulo}</span>
                      </NavLink>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {esEscritorio && (
          <button
            type="button"
            className="sidebar__collapse"
            onClick={onAlternarColapso}
            aria-label={colapsado ? 'Expandir menú' : 'Colapsar menú'}
            aria-expanded={!colapsado}
          >
            <Icon nombre="chevrons-left" tamano={18} className="sidebar__collapse-icon" />
            <span className="sidebar__label">Colapsar menú</span>
          </button>
        )}
      </aside>
    </>
  );
}

export default Sidebar;
