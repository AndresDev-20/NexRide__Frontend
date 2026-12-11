import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from '../../components/Icon/Icon';
import SidebarEnlace from './SidebarEnlace';
import { rutaDeItem } from './menu';
import { cx } from '../../utils/clases';

// Tiempo antes de cerrar la ventanita flotante al sacar el mouse (para alcanzar a entrar en ella)
const ESPERA_CIERRE = 160;

/**
 * Un grupo del menú (Ventas, Inventario, Administración…).
 * - Con un solo enlace visible, se muestra como enlace directo.
 * - Menú normal: el encabezado abre y cierra el grupo (acordeón) y los enlaces entran en cascada
 *   sobre una guía vertical.
 * - Menú colapsado (solo íconos): al pasar el mouse o tocar el ícono sale una ventanita flotante
 *   con los enlaces del grupo, a la derecha del menú.
 */
function SidebarGrupo({ grupo, abierto, onAlternar, compacto, pathname, pendientes, onNavegar }) {
  const encabezado = useRef(null);
  const temporizador = useRef(null);
  const [flotante, setFlotante] = useState(null);
  const idLista = `sidebar-grupo-${grupo.id}`;

  const contadorDe = (item) => (item.contador ? pendientes : 0);
  const activo = grupo.items.some((i) => rutaDeItem(i, pathname));
  const totalContador = grupo.items.reduce((s, i) => s + contadorDe(i), 0);

  // La ventanita se cierra con Escape
  useEffect(() => {
    if (!flotante) return undefined;
    const alPresionar = (e) => { if (e.key === 'Escape') setFlotante(null); };
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [flotante]);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  if (grupo.items.length === 1) {
    const item = grupo.items[0];
    return (
      <li className="sidebar__group sidebar__group--single">
        <SidebarEnlace item={item} activo={rutaDeItem(item, pathname)} compacto={compacto} contador={contadorDe(item)} onNavegar={onNavegar} />
      </li>
    );
  }

  const abrirFlotante = () => {
    clearTimeout(temporizador.current);
    const caja = encabezado.current.getBoundingClientRect();
    const alto = 56 + grupo.items.length * 42;
    setFlotante({ top: Math.max(8, Math.min(caja.top, window.innerHeight - alto - 8)), left: caja.right + 10 });
  };
  const cerrarFlotante = () => {
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setFlotante(null), ESPERA_CIERRE);
  };

  const alTocarEncabezado = () => {
    if (compacto) {
      if (flotante) setFlotante(null);
      else abrirFlotante();
      return;
    }
    onAlternar(grupo.id);
  };

  const navegar = () => {
    setFlotante(null);
    onNavegar();
  };

  const desplegado = abierto && !compacto;

  return (
    <li className={cx('sidebar__group', desplegado && 'sidebar__group--open', activo && 'sidebar__group--active')}>
      <button
        ref={encabezado}
        type="button"
        className="sidebar__group-header"
        onClick={alTocarEncabezado}
        onMouseEnter={compacto ? abrirFlotante : undefined}
        onMouseLeave={compacto ? cerrarFlotante : undefined}
        aria-expanded={compacto ? Boolean(flotante) : desplegado}
        aria-controls={compacto ? undefined : idLista}
        title={compacto ? grupo.titulo : undefined}
      >
        <span className="sidebar__group-icon">
          <Icon nombre={grupo.icono} tamano={18} />
        </span>
        <span className="sidebar__label sidebar__group-title">{grupo.titulo}</span>
        {totalContador > 0 && !desplegado && (
          <span className="sidebar__contador" key={totalContador} aria-label={`${totalContador} pendientes`}>
            {totalContador > 99 ? '99+' : totalContador}
          </span>
        )}
        <Icon nombre="chevron-down" tamano={16} className="sidebar__label sidebar__group-chevron" />
      </button>

      {desplegado && (
        <ul id={idLista} className="sidebar__sublist">
          {grupo.items.map((item, i) => (
            <li key={item.ruta}>
              <SidebarEnlace item={item} anidado indice={i} activo={rutaDeItem(item, pathname)} contador={contadorDe(item)} onNavegar={onNavegar} />
            </li>
          ))}
        </ul>
      )}

      {compacto && flotante && createPortal(
        <div
          className="sidebar-flyout"
          style={{ top: flotante.top, left: flotante.left }}
          onMouseEnter={() => clearTimeout(temporizador.current)}
          onMouseLeave={cerrarFlotante}
          role="menu"
          aria-label={grupo.titulo}
        >
          <p className="sidebar-flyout__title">
            <Icon nombre={grupo.icono} tamano={16} />
            {grupo.titulo}
          </p>
          <ul className="sidebar-flyout__list">
            {grupo.items.map((item, i) => (
              <li key={item.ruta} role="none">
                <SidebarEnlace item={item} anidado indice={i} activo={rutaDeItem(item, pathname)} contador={contadorDe(item)} onNavegar={navegar} />
              </li>
            ))}
          </ul>
        </div>,
        document.body
      )}
    </li>
  );
}

export default SidebarGrupo;
