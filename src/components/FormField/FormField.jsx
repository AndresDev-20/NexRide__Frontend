import { cx } from '../../utils/clases';
import './FormField.css';

/**
 * Envoltura común de los campos: etiqueta, control, ayuda y mensaje de error.
 * La usan Input, Select y Textarea; normalmente no se usa directo.
 */
function FormField({ id, etiqueta, ayuda, error, requerido, disabled, className, children }) {
  return (
    <div className={cx('field', error && 'field--error', disabled && 'field--disabled', className)}>
      {etiqueta && (
        <label className="field__label" htmlFor={id}>
          {etiqueta}
          {requerido && <span className="field__required" aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="field__error" id={`${id}-error`} role="alert">{error}</p>
      ) : (
        ayuda && <p className="field__hint" id={`${id}-ayuda`}>{ayuda}</p>
      )}
    </div>
  );
}

export default FormField;
