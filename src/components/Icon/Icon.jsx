import { ICONOS } from './iconos';
import { cx } from '../../utils/clases';
import './Icon.css';

/**
 * Ícono SVG. Hereda el color del texto (currentColor).
 *   <Icon nombre="search" />
 *   <Icon nombre="trash" tamano={18} titulo="Eliminar" />
 * Sin `titulo` es decorativo y los lectores de pantalla lo ignoran.
 */
function Icon({ nombre, tamano = 20, titulo, className, ...resto }) {
  const trazos = ICONOS[nombre];
  if (!trazos) return null;

  return (
    <svg
      className={cx('icon', className)}
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={titulo ? undefined : true}
      role={titulo ? 'img' : undefined}
      {...resto}
    >
      {titulo && <title>{titulo}</title>}
      {trazos}
    </svg>
  );
}

export default Icon;
