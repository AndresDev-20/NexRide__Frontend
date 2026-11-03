import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './Button.css';

/**
 * Botón de la app.
 *   <Button>Guardar</Button>
 *   <Button variante="danger" icono="trash" cargando={guardando}>Anular</Button>
 *   <Button variante="ghost" icono="close" soloIcono aria-label="Cerrar" />
 * Variantes: primary, secondary, ghost, danger, success. Tamaños: sm, md, lg.
 */
function Button({
  children,
  variante = 'primary',
  tamano = 'md',
  icono,
  iconoDerecha,
  cargando = false,
  anchoCompleto = false,
  soloIcono = false,
  type = 'button',
  disabled,
  className,
  ...resto
}) {
  return (
    <button
      type={type}
      className={cx(
        'button',
        `button--${variante}`,
        `button--${tamano}`,
        anchoCompleto && 'button--full',
        soloIcono && 'button--icon-only',
        cargando && 'button--loading',
        className
      )}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      {...resto}
    >
      {cargando && <span className="button__spinner" aria-hidden="true" />}
      <span className="button__content">
        {icono && <Icon nombre={icono} tamano={tamano === 'sm' ? 16 : 18} className="button__icon" />}
        {children && <span className="button__label">{children}</span>}
        {iconoDerecha && <Icon nombre={iconoDerecha} tamano={tamano === 'sm' ? 16 : 18} className="button__icon" />}
      </span>
    </button>
  );
}

export default Button;
