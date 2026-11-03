import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './Stepper.css';

/**
 * Pasos numerados con línea de progreso.
 *   <Stepper pasos={['Datos', 'Precios', 'Stock']} actual={1} completados={[0]} onIr={setPaso} />
 * Se puede saltar a un paso ya completado o al siguiente del último completado.
 */
function Stepper({ pasos, actual, completados = [], onIr, className }) {
  const hecho = (i) => completados.includes(i);
  const alcanzable = (i) => i <= actual || hecho(i) || hecho(i - 1);
  const progreso = pasos.length > 1 ? actual / (pasos.length - 1) : 1;

  return (
    <nav className={cx('stepper', className)} aria-label="Pasos">
      <div className="stepper__track" aria-hidden="true">
        <span className="stepper__progress" style={{ transform: `scaleX(${progreso})` }} />
      </div>
      <ol className="stepper__list">
        {pasos.map((titulo, i) => (
          <li key={titulo} className="stepper__item">
            <button
              type="button"
              className={cx(
                'stepper__step',
                i === actual && 'stepper__step--current',
                hecho(i) && i !== actual && 'stepper__step--done'
              )}
              onClick={() => onIr?.(i)}
              disabled={!alcanzable(i)}
              aria-current={i === actual ? 'step' : undefined}
            >
              <span className="stepper__circle">
                {hecho(i) && i !== actual ? <Icon nombre="check" tamano={16} /> : i + 1}
              </span>
              <span className="stepper__label">{titulo}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default Stepper;
