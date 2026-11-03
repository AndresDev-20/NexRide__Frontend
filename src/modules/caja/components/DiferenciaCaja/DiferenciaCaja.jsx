import Icon from '../../../../components/Icon/Icon';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './DiferenciaCaja.css';

/**
 * Diferencia del arqueo: verde si sobra, rojo si falta, y "Cuadra" si es exacta.
 * `grande` para mostrarla destacada en el cierre.
 */
function DiferenciaCaja({ valor, grande = false }) {
  if (valor === null || valor === undefined) return <span className="diferencia-caja diferencia-caja--vacia">—</span>;
  const redondeado = Math.round(valor);
  const estado = redondeado === 0 ? 'cuadra' : redondeado > 0 ? 'sobra' : 'falta';
  const texto = { cuadra: 'Cuadra', sobra: `Sobran ${formatoMoneda(redondeado)}`, falta: `Faltan ${formatoMoneda(-redondeado)}` }[estado];
  const icono = { cuadra: 'check-circle', sobra: 'arrow-up', falta: 'arrow-down' }[estado];

  return (
    <span className={cx('diferencia-caja', `diferencia-caja--${estado}`, grande && 'diferencia-caja--grande')}>
      <Icon nombre={icono} tamano={grande ? 22 : 16} />
      <span className="tabular">{texto}</span>
    </span>
  );
}

export default DiferenciaCaja;
