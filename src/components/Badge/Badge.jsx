import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './Badge.css';

/**
 * Etiqueta de estado.
 *   <Badge variante="success">Activo</Badge>
 *   <Badge variante="danger" pulso punto>Stock bajo</Badge>
 * Variantes: neutral, primary, accent, success, warning, danger, info.
 * `pulso` hace que el punto lata (alertas que piden atención).
 */
function Badge({ children, variante = 'neutral', punto = false, pulso = false, icono, className }) {
  return (
    <span className={cx('badge', `badge--${variante}`, pulso && 'badge--pulse', className)}>
      {(punto || pulso) && <span className="badge__dot" aria-hidden="true" />}
      {icono && <Icon nombre={icono} tamano={13} />}
      {children}
    </span>
  );
}

export default Badge;
