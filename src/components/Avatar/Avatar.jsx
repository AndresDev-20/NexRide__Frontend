import { cx } from '../../utils/clases';
import './Avatar.css';

// "Carlos Andrés Pérez" → "CP"
const iniciales = (nombre = '') => {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const primera = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primera + ultima).toUpperCase();
};

/**
 * Avatar con las iniciales del nombre (más adelante, la foto).
 *   <Avatar nombre="Carlos Pérez" tamano="sm" />
 * Tamaños: sm, md, lg. `inactivo` lo muestra en gris.
 */
function Avatar({ nombre, imagen, tamano = 'md', inactivo = false, className }) {
  return (
    <span className={cx('avatar', `avatar--${tamano}`, inactivo && 'avatar--inactive', className)} aria-hidden="true">
      {imagen ? <img src={imagen} alt="" className="avatar__image" /> : iniciales(nombre)}
    </span>
  );
}

export default Avatar;
