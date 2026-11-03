import { useId } from 'react';
import FormField from '../FormField/FormField';
import { atributosAria } from '../../utils/aria';
import './Textarea.css';

// Texto largo (observaciones, motivos de anulación)
function Textarea({ ref, id, etiqueta, ayuda, error, requerido, filas = 3, className, disabled, ...resto }) {
  const idGenerado = useId();
  const idCampo = id || idGenerado;

  return (
    <FormField id={idCampo} etiqueta={etiqueta} ayuda={ayuda} error={error} requerido={requerido} disabled={disabled} className={className}>
      <textarea
        ref={ref}
        id={idCampo}
        rows={filas}
        className="field__control textarea"
        disabled={disabled}
        required={requerido}
        {...atributosAria(idCampo, error, ayuda)}
        {...resto}
      />
    </FormField>
  );
}

export default Textarea;
