import { useId } from 'react';
import { cx } from '../../utils/clases';
import './Switch.css';

/**
 * Interruptor encendido/apagado (activar o desactivar usuarios, métodos de pago…).
 *   <Switch etiqueta="Activo" checked={activo} onChange={(e) => setActivo(e.target.checked)} />
 */
function Switch({ ref, id, etiqueta, descripcion, disabled, className, ...resto }) {
  const idGenerado = useId();
  const idCampo = id || idGenerado;

  return (
    <label className={cx('switch', disabled && 'switch--disabled', className)} htmlFor={idCampo}>
      <input ref={ref} id={idCampo} type="checkbox" role="switch" className="switch__input" disabled={disabled} {...resto} />
      <span className="switch__track" aria-hidden="true">
        <span className="switch__thumb" />
      </span>
      {(etiqueta || descripcion) && (
        <span className="switch__text">
          {etiqueta && <span className="switch__label">{etiqueta}</span>}
          {descripcion && <span className="switch__description">{descripcion}</span>}
        </span>
      )}
    </label>
  );
}

export default Switch;
