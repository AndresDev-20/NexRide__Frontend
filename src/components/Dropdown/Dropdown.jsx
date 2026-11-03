import { useEffect, useId, useRef, useState } from 'react';
import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './Dropdown.css';

/**
 * Menú desplegable.
 *   <Dropdown
 *     disparador={(props) => <button {...props}>Mi cuenta</button>}
 *     opciones={[
 *       { etiqueta: 'Mi perfil', icono: 'user', onClick: irAPerfil },
 *       { separador: true },
 *       { etiqueta: 'Cerrar sesión', icono: 'logout', peligro: true, onClick: salir }
 *     ]}
 *   />
 * Se cierra con Esc, al hacer clic afuera o al elegir una opción. Se navega con las flechas.
 * `encabezado` es contenido opcional arriba de las opciones. Alineación: derecha (por defecto) o izquierda.
 */
function Dropdown({ disparador, opciones, encabezado, alinear = 'derecha', className }) {
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef(null);
  const menu = useRef(null);
  const idMenu = useId();

  useEffect(() => {
    if (!abierto) return undefined;

    const alHacerClic = (evento) => {
      if (!contenedor.current?.contains(evento.target)) setAbierto(false);
    };
    const alPresionar = (evento) => {
      if (evento.key === 'Escape') {
        setAbierto(false);
        contenedor.current?.querySelector('[aria-haspopup]')?.focus();
      }
    };

    document.addEventListener('mousedown', alHacerClic);
    document.addEventListener('keydown', alPresionar);
    // Al abrir, el foco pasa a la primera opción
    menu.current?.querySelector('[role="menuitem"]')?.focus();
    return () => {
      document.removeEventListener('mousedown', alHacerClic);
      document.removeEventListener('keydown', alPresionar);
    };
  }, [abierto]);

  // Flechas arriba y abajo para moverse entre opciones
  const alNavegar = (evento) => {
    if (evento.key !== 'ArrowDown' && evento.key !== 'ArrowUp') return;
    evento.preventDefault();
    const items = [...menu.current.querySelectorAll('[role="menuitem"]')];
    const actual = items.indexOf(document.activeElement);
    const siguiente = evento.key === 'ArrowDown' ? (actual + 1) % items.length : (actual - 1 + items.length) % items.length;
    items[siguiente]?.focus();
  };

  const elegir = (opcion) => {
    setAbierto(false);
    opcion.onClick?.();
  };

  return (
    <div ref={contenedor} className={cx('dropdown', className)}>
      {disparador({
        onClick: () => setAbierto((a) => !a),
        'aria-haspopup': 'menu',
        'aria-expanded': abierto,
        'aria-controls': idMenu
      })}

      {abierto && (
        <div
          ref={menu}
          id={idMenu}
          className={cx('dropdown__menu', `dropdown__menu--${alinear}`)}
          role="menu"
          onKeyDown={alNavegar}
        >
          {encabezado && <div className="dropdown__header">{encabezado}</div>}
          {opciones.map((opcion, i) => (opcion.separador ? (
            <hr key={`sep-${i}`} className="dropdown__separator" />
          ) : (
            <button
              key={opcion.etiqueta}
              type="button"
              role="menuitem"
              className={cx('dropdown__item', opcion.peligro && 'dropdown__item--danger')}
              onClick={() => elegir(opcion)}
            >
              {opcion.icono && <Icon nombre={opcion.icono} tamano={18} />}
              {opcion.etiqueta}
            </button>
          )))}
        </div>
      )}
    </div>
  );
}

export default Dropdown;
