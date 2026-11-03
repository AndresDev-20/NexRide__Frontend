import { useEffect } from 'react';
import Button from '../../../../components/Button/Button';
import './TabFormulario.css';

/**
 * Estructura común de las pestañas con formulario: los campos (deshabilitados en solo lectura)
 * y una barra con el botón Guardar, que solo se activa si hay cambios.
 * Avisa al padre con `onPendiente(true|false)` para marcar la pestaña con un punto.
 */
function TabFormulario({ onSubmit, soloLectura, pendiente, guardando, onPendiente, onDescartar, children }) {
  useEffect(() => {
    onPendiente?.(pendiente);
  }, [pendiente, onPendiente]);

  return (
    <form className="tab-formulario" onSubmit={onSubmit} noValidate>
      {/* Un fieldset deshabilitado deshabilita todos los campos de adentro */}
      <fieldset className="tab-formulario__fields" disabled={soloLectura}>
        {children}
      </fieldset>

      {!soloLectura && (
        <div className="tab-formulario__bar">
          <span className="tab-formulario__status">{pendiente ? 'Tienes cambios sin guardar' : 'Todo guardado'}</span>
          <div className="tab-formulario__actions">
            {pendiente && <Button variante="ghost" onClick={onDescartar} disabled={guardando}>Descartar</Button>}
            <Button type="submit" icono="check" cargando={guardando} disabled={!pendiente}>Guardar</Button>
          </div>
        </div>
      )}
    </form>
  );
}

export default TabFormulario;
