import { useId, useState } from 'react';
import FormField from '../FormField/FormField';
import Icon from '../Icon/Icon';
import { atributosAria } from '../../utils/aria';
import { cx } from '../../utils/clases';
import './PasswordInput.css';

// Fuerza de 0 a 4 según largo, letras, números y símbolos
const calcularFuerza = (valor = '') => {
  if (!valor) return 0;
  let puntos = 0;
  if (valor.length >= 8) puntos += 1;
  if (valor.length >= 12) puntos += 1;
  if (/[A-Za-z]/.test(valor) && /\d/.test(valor)) puntos += 1;
  if (/[^A-Za-z0-9]/.test(valor) || (/[a-z]/.test(valor) && /[A-Z]/.test(valor))) puntos += 1;
  return Math.max(1, puntos);
};

const NIVELES = ['', 'Débil', 'Aceptable', 'Buena', 'Fuerte'];

/**
 * Campo de contraseña con botón para verla. Funciona con react-hook-form.
 *   <PasswordInput etiqueta="Contraseña" medidor valor={watch('password')} {...register('password')} />
 * `medidor` muestra una barra de fuerza (necesita `valor` para calcularla).
 */
function PasswordInput({ ref, id, etiqueta, ayuda, error, requerido, medidor = false, valor, className, disabled, ...resto }) {
  const idGenerado = useId();
  const idCampo = id || idGenerado;
  const [visible, setVisible] = useState(false);
  const fuerza = medidor ? calcularFuerza(valor) : 0;

  return (
    <FormField id={idCampo} etiqueta={etiqueta} ayuda={ayuda} error={error} requerido={requerido} disabled={disabled} className={className}>
      <div className="password-input">
        <input
          ref={ref}
          id={idCampo}
          type={visible ? 'text' : 'password'}
          className="field__control password-input__control"
          disabled={disabled}
          required={requerido}
          {...atributosAria(idCampo, error, ayuda)}
          {...resto}
        />
        <button
          type="button"
          className="password-input__toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
          disabled={disabled}
        >
          <Icon nombre={visible ? 'eye-off' : 'eye'} tamano={18} />
        </button>
      </div>
      {medidor && (
        <div className={cx('password-input__meter', `password-input__meter--${fuerza}`)} aria-live="polite">
          <span className="password-input__bars" aria-hidden="true">
            {[1, 2, 3, 4].map((n) => <span key={n} className="password-input__bar" />)}
          </span>
          <span className="password-input__level">{NIVELES[fuerza]}</span>
        </div>
      )}
    </FormField>
  );
}

export default PasswordInput;
