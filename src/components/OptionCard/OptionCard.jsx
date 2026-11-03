import { useId } from 'react';
import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './OptionCard.css';

/**
 * Tarjeta seleccionable (funciona como un radio). Varias con el mismo `name` forman un grupo.
 *   <OptionCard titulo="Tirilla 80 mm" descripcion="Impresora POS" value="tirilla" {...register('formato')}>
 *     <DibujoTirilla />
 *   </OptionCard>
 * `children` es una ilustración opcional que va arriba del título.
 */
function OptionCard({ ref, titulo, descripcion, icono, children, className, disabled, ...resto }) {
  const id = useId();

  return (
    <label htmlFor={id} className={cx('option-card', disabled && 'option-card--disabled', className)}>
      <input ref={ref} id={id} type="radio" className="option-card__input" disabled={disabled} {...resto} />
      <span className="option-card__check" aria-hidden="true">
        <Icon nombre="check" tamano={14} />
      </span>
      {children && <span className="option-card__art">{children}</span>}
      <span className="option-card__text">
        <span className="option-card__title">
          {icono && <Icon nombre={icono} tamano={18} />}
          {titulo}
        </span>
        {descripcion && <span className="option-card__description">{descripcion}</span>}
      </span>
    </label>
  );
}

export default OptionCard;
