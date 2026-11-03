import { useId } from 'react';
import FormField from '../FormField/FormField';
import { atributosAria } from '../../utils/aria';
import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './Input.css';

/**
 * Campo de texto. Funciona con react-hook-form:
 *   <Input etiqueta="Nombre" requerido error={errors.nombre?.message} {...register('nombre')} />
 *   <Input etiqueta="Precio" icono="credit-card" sufijo="COP" type="number" />
 */
function Input({ ref, id, etiqueta, ayuda, error, requerido, icono, sufijo, className, disabled, ...resto }) {
  const idGenerado = useId();
  const idCampo = id || idGenerado;

  return (
    <FormField id={idCampo} etiqueta={etiqueta} ayuda={ayuda} error={error} requerido={requerido} disabled={disabled} className={className}>
      <div className={cx('input', icono && 'input--with-icon', sufijo && 'input--with-suffix')}>
        {icono && <Icon nombre={icono} tamano={18} className="input__icon" />}
        <input
          ref={ref}
          id={idCampo}
          className="field__control input__control"
          disabled={disabled}
          required={requerido}
          {...atributosAria(idCampo, error, ayuda)}
          {...resto}
        />
        {sufijo && <span className="input__suffix">{sufijo}</span>}
      </div>
    </FormField>
  );
}

export default Input;
