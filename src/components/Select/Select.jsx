import { useId } from 'react';
import FormField from '../FormField/FormField';
import { atributosAria } from '../../utils/aria';
import Icon from '../Icon/Icon';
import './Select.css';

/**
 * Lista desplegable.
 *   <Select etiqueta="Rol" opciones={[{ valor: 1, etiqueta: 'Administrador' }]} placeholder="Selecciona…" {...register('rolId')} />
 * También acepta <option> como children.
 */
function Select({ ref, id, etiqueta, ayuda, error, requerido, opciones, placeholder, children, className, disabled, ...resto }) {
  const idGenerado = useId();
  const idCampo = id || idGenerado;

  return (
    <FormField id={idCampo} etiqueta={etiqueta} ayuda={ayuda} error={error} requerido={requerido} disabled={disabled} className={className}>
      <div className="select">
        <select
          ref={ref}
          id={idCampo}
          className="field__control select__control"
          disabled={disabled}
          required={requerido}
          {...atributosAria(idCampo, error, ayuda)}
          {...resto}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {opciones
            ? opciones.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor} disabled={opcion.disabled}>
                {opcion.etiqueta}
              </option>
            ))
            : children}
        </select>
        <Icon nombre="chevron-down" tamano={18} className="select__arrow" />
      </div>
    </FormField>
  );
}

export default Select;
