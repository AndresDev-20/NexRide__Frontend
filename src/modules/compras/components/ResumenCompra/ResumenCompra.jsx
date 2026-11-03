import { useContador } from '../../../../hooks/useContador';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import './ResumenCompra.css';

/**
 * Totales de la compra: subtotal, descuento, IVA y total (el total cuenta animado).
 * `unidades` y `lineas` son solo informativos.
 */
function ResumenCompra({ totales, lineas, unidades }) {
  const totalAnimado = useContador(totales.total, 400);

  return (
    <dl className="resumen-compra">
      <div className="resumen-compra__fila">
        <dt>{formatoNumero(lineas)} producto(s) · {formatoNumero(unidades)} unidad(es)</dt>
      </div>
      <div className="resumen-compra__fila">
        <dt>Subtotal</dt>
        <dd className="tabular">{formatoMoneda(totales.subtotal)}</dd>
      </div>
      {totales.descuento > 0 && (
        <div className="resumen-compra__fila resumen-compra__fila--descuento">
          <dt>Descuento</dt>
          <dd className="tabular">− {formatoMoneda(totales.descuento)}</dd>
        </div>
      )}
      <div className="resumen-compra__fila">
        <dt>IVA</dt>
        <dd className="tabular">{formatoMoneda(totales.iva)}</dd>
      </div>
      <div className="resumen-compra__fila resumen-compra__fila--total">
        <dt>Total</dt>
        <dd className="tabular" aria-live="polite">{formatoMoneda(Math.round(totalAnimado))}</dd>
      </div>
    </dl>
  );
}

export default ResumenCompra;
