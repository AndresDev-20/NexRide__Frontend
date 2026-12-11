import { useContador } from '../../../../hooks/useContador';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import './TotalVenta.css';

/**
 * Tarjeta azul noche con el desglose y el total en grande (animado), igual en tema claro y oscuro.
 *   <TotalVenta filas={[{ etiqueta: 'Subtotal', valor: 20000 }, { etiqueta: 'Descuento', valor: 1000, signo: '−' }]}
 *               etiqueta="Total a cobrar" total={19000} />
 * Las filas con valor 0 o vacío no se muestran (salvo `siempre: true`).
 */
function TotalVenta({ filas = [], etiqueta = 'Total a cobrar', total }) {
  const animado = useContador(total, 350);
  const visibles = filas.filter((f) => f && (f.siempre || Number(f.valor) > 0));
  return (
    <div className="total-venta">
      {visibles.length > 0 && (
        <dl className="total-venta__desglose">
          {visibles.map((f) => (
            <div key={f.etiqueta}>
              <dt>{f.etiqueta}</dt>
              <dd className="tabular">{f.signo ? `${f.signo} ` : ''}{formatoMoneda(f.valor)}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="total-venta__fila">
        <span>{etiqueta}</span>
        <strong className="tabular">{formatoMoneda(Math.round(animado))}</strong>
      </p>
    </div>
  );
}

export default TotalVenta;
