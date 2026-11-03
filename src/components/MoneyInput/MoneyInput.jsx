import { useId } from 'react';
import FormField from '../FormField/FormField';
import { atributosAria } from '../../utils/aria';
import { formatoNumero } from '../../utils/formatoMoneda';
import './MoneyInput.css';

/**
 * Campo de pesos colombianos: se escribe 300000 y se ve "$ 300.000".
 * Trabaja con números enteros (el COP no usa centavos). Con react-hook-form va con Controller:
 *   <Controller name="monto" control={control} rules={{ ... }}
 *     render={({ field, fieldState }) => (
 *       <MoneyInput etiqueta="Monto" {...field} error={fieldState.error?.message} />
 *     )} />
 * `value` es un número (o null si está vacío) y `onChange` recibe un número (o null).
 */
function MoneyInput({ ref, id, etiqueta, ayuda, error, requerido, value, onChange, onBlur, name, disabled, tamano = 'md', className, ...resto }) {
  const idGenerado = useId();
  const idCampo = id || idGenerado;
  const texto = value === null || value === undefined || value === '' ? '' : formatoNumero(value);

  const alCambiar = (evento) => {
    const digitos = evento.target.value.replace(/\D/g, '').slice(0, 13);
    onChange?.(digitos === '' ? null : Number(digitos));
  };

  return (
    <FormField id={idCampo} etiqueta={etiqueta} ayuda={ayuda} error={error} requerido={requerido} disabled={disabled} className={className}>
      <div className={`money-input money-input--${tamano}`}>
        <span className="money-input__prefix" aria-hidden="true">$</span>
        <input
          ref={ref}
          id={idCampo}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className="field__control money-input__control tabular"
          value={texto}
          onChange={alCambiar}
          onBlur={onBlur}
          disabled={disabled}
          required={requerido}
          {...atributosAria(idCampo, error, ayuda)}
          {...resto}
        />
      </div>
    </FormField>
  );
}

export default MoneyInput;
