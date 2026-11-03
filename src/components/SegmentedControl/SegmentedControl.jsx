import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './SegmentedControl.css';

/**
 * Grupo de botones para elegir una sola opción (como pestañas pequeñas).
 *   <SegmentedControl
 *     etiqueta="Estado"
 *     opciones={[{ valor: '', etiqueta: 'Todos' }, { valor: 'agotados', etiqueta: 'Agotados', icono: 'alert-circle' }]}
 *     valor={estado} onCambiar={setEstado}
 *   />
 * En móvil se puede desplazar de lado si no caben todas.
 */
function SegmentedControl({ opciones, valor, onCambiar, etiqueta, tamano = 'md', className }) {
  return (
    <div className={cx('segmented', `segmented--${tamano}`, className)} role="radiogroup" aria-label={etiqueta}>
      {opciones.map((opcion) => (
        <button
          key={opcion.valor}
          type="button"
          role="radio"
          aria-checked={opcion.valor === valor}
          className={cx('segmented__option', opcion.valor === valor && 'segmented__option--active')}
          onClick={() => onCambiar(opcion.valor)}
        >
          {opcion.icono && <Icon nombre={opcion.icono} tamano={16} />}
          {opcion.etiqueta}
          {opcion.contador !== undefined && <span className="segmented__count tabular">{opcion.contador}</span>}
        </button>
      ))}
    </div>
  );
}

export default SegmentedControl;
