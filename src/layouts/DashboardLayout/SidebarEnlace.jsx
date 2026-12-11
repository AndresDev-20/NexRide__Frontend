import { NavLink } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import Badge from '../../components/Badge/Badge';
import { cx } from '../../utils/clases';

/**
 * Un enlace del menú lateral.
 * - `anidado`: va dentro de un grupo abierto (más pequeño, con su punto en la guía).
 * - `indice`: posición dentro del grupo, para que los enlaces entren en cascada.
 * - `contador`: número que se muestra a la derecha (pedidos esperando).
 */
function SidebarEnlace({ item, activo, compacto, anidado, indice = 0, contador = 0, onNavegar }) {
  const clases = cx('sidebar__link', anidado && 'sidebar__link--nested', activo && 'sidebar__link--active');
  const estilo = anidado ? { '--stagger-index': indice } : undefined;

  if (item.pronto) {
    return (
      <span className={cx(clases, 'sidebar__link--disabled')} style={estilo} title={compacto ? `${item.titulo} (próximamente)` : 'Próximamente'} aria-disabled="true">
        <Icon nombre={item.icono} tamano={anidado ? 18 : 20} className="sidebar__icon" />
        <span className="sidebar__label">{item.titulo}</span>
        <Badge className="sidebar__soon">Pronto</Badge>
      </span>
    );
  }

  return (
    <NavLink
      to={item.ruta}
      end={item.ruta === '/'}
      className={clases}
      style={estilo}
      title={compacto ? item.titulo : undefined}
      aria-current={activo ? 'page' : undefined}
      onClick={onNavegar}
    >
      <Icon nombre={item.icono} tamano={anidado ? 18 : 20} className="sidebar__icon" />
      <span className="sidebar__label">{item.titulo}</span>
      {contador > 0 && (
        <span className="sidebar__contador" key={contador} aria-label={`${contador} pendientes`}>
          {contador > 99 ? '99+' : contador}
        </span>
      )}
    </NavLink>
  );
}

export default SidebarEnlace;
