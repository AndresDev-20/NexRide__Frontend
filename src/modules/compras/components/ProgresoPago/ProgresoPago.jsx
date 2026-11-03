import { formatoMoneda, formatoPorcentaje } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './ProgresoPago.css';

/**
 * Barra de lo pagado de una cuenta: "Pagado $ 40.000 de $ 100.000 (40 %)".
 * La barra se llena con scaleX (animación fluida, solo transform).
 */
function ProgresoPago({ total, saldo, compacto = false }) {
  const pagado = Math.max(0, total - saldo);
  const porcentaje = total > 0 ? Math.min(100, (pagado / total) * 100) : 0;

  return (
    <div className={cx('progreso-pago', compacto && 'progreso-pago--compacto')}>
      {!compacto && (
        <div className="progreso-pago__texto">
          <span>Pagado <strong className="tabular">{formatoMoneda(pagado)}</strong> de <span className="tabular">{formatoMoneda(total)}</span></span>
          <span className="tabular">{formatoPorcentaje(porcentaje, 0)}</span>
        </div>
      )}
      <div
        className="progreso-pago__barra"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(porcentaje)}
        aria-label="Porcentaje pagado"
      >
        <span
          className={cx('progreso-pago__relleno', porcentaje >= 100 && 'progreso-pago__relleno--completo')}
          style={{ '--progreso': porcentaje / 100 }}
        />
      </div>
    </div>
  );
}

export default ProgresoPago;
