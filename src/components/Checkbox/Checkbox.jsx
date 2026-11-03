import { useId } from 'react';
import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './Checkbox.css';

/**
 * Casilla de verificación.
 *   <Checkbox etiqueta="Marcar todo el módulo" {...register('todos')} />
 *   <Checkbox etiqueta="..." checked={x} indeterminado onChange={...} />
 */
function Checkbox({ ref, id, etiqueta, descripcion, error, indeterminado = false, disabled, className, ...resto }) {
  const idGenerado = useId();
  const idCampo = id || idGenerado;

  // `indeterminate` no existe como atributo HTML: se asigna en el elemento
  const asignarRef = (elemento) => {
    if (elemento) elemento.indeterminate = indeterminado;
    if (typeof ref === 'function') ref(elemento);
    else if (ref) ref.current = elemento;
  };

  return (
    <div className={cx('checkbox', disabled && 'checkbox--disabled', error && 'checkbox--error', className)}>
      <label className="checkbox__wrapper" htmlFor={idCampo}>
        <input ref={asignarRef} id={idCampo} type="checkbox" className="checkbox__input" disabled={disabled} {...resto} />
        <span className="checkbox__box" aria-hidden="true">
          <Icon nombre="check" tamano={14} className="checkbox__check" />
          <span className="checkbox__dash" />
        </span>
        {(etiqueta || descripcion) && (
          <span className="checkbox__text">
            {etiqueta && <span className="checkbox__label">{etiqueta}</span>}
            {descripcion && <span className="checkbox__description">{descripcion}</span>}
          </span>
        )}
      </label>
      {error && <p className="checkbox__error" role="alert">{error}</p>}
    </div>
  );
}

export default Checkbox;
