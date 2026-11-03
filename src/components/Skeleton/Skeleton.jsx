import { cx } from '../../utils/clases';
import './Skeleton.css';

/**
 * Bloque gris con brillo que ocupa el lugar del contenido mientras carga.
 *   <Skeleton />                         → una línea de texto
 *   <Skeleton lineas={3} />              → párrafo
 *   <Skeleton forma="circulo" ancho="3rem" />
 *   <Skeleton forma="rectangulo" alto="10rem" />
 */
function Skeleton({ forma = 'texto', ancho, alto, lineas = 1, className }) {
  if (forma === 'texto' && lineas > 1) {
    return (
      <div className="skeleton-group" aria-hidden="true">
        {Array.from({ length: lineas }, (_, i) => (
          // La última línea más corta, como un párrafo real
          <span key={i} className="skeleton skeleton--texto" style={{ width: i === lineas - 1 ? '60%' : ancho }} />
        ))}
      </div>
    );
  }

  return (
    <span
      className={cx('skeleton', `skeleton--${forma}`, className)}
      style={{ width: ancho, height: alto }}
      aria-hidden="true"
    />
  );
}

export default Skeleton;
