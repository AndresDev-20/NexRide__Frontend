import Icon from '../Icon/Icon';
import { formatoMoneda, formatoNumero } from '../../utils/formatoMoneda';
import { cx } from '../../utils/clases';
import { DENOMINACIONES_COP } from '../../utils/dinero';
import './ContadorDinero.css';

/**
 * Conteo de efectivo por billetes y monedas, con botones +/− grandes (cómodo en tablet).
 * `conteo` = { "50000": 2, "1000": 3 }; `onCambiar(nuevoConteo)` recibe el objeto completo.
 */
function ContadorDinero({ conteo, onCambiar, denominaciones = DENOMINACIONES_COP, disabled = false }) {
  const cambiar = (valor, cantidad) => {
    const nuevo = { ...conteo };
    const limpia = Math.max(0, Math.min(9999, Number.parseInt(cantidad, 10) || 0));
    if (limpia === 0) delete nuevo[valor];
    else nuevo[valor] = limpia;
    onCambiar(nuevo);
  };

  const fila = (valor) => {
    const cantidad = conteo[valor] ?? 0;
    return (
      <li key={valor} className={cx('contador-dinero__fila', cantidad > 0 && 'contador-dinero__fila--con-valor')}>
        <span className="contador-dinero__denominacion tabular">{formatoMoneda(valor)}</span>
        <span className="contador-dinero__control">
          <button type="button" className="contador-dinero__boton" onClick={() => cambiar(valor, cantidad - 1)} disabled={disabled || cantidad === 0} aria-label={`Quitar uno de ${formatoMoneda(valor)}`}>
            <Icon nombre="minus" tamano={18} />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            className="contador-dinero__cantidad tabular"
            value={cantidad || ''}
            placeholder="0"
            onChange={(e) => cambiar(valor, e.target.value)}
            onFocus={(e) => e.target.select()}
            disabled={disabled}
            aria-label={`Cantidad de ${formatoMoneda(valor)}`}
          />
          <button type="button" className="contador-dinero__boton" onClick={() => cambiar(valor, cantidad + 1)} disabled={disabled} aria-label={`Agregar uno de ${formatoMoneda(valor)}`}>
            <Icon nombre="plus" tamano={18} />
          </button>
        </span>
        <span className="contador-dinero__subtotal tabular">{cantidad > 0 ? formatoMoneda(valor * cantidad) : '—'}</span>
      </li>
    );
  };

  const unidades = (lista) => lista.reduce((suma, valor) => suma + (conteo[valor] ?? 0), 0);

  return (
    <div className="contador-dinero">
      <section className="contador-dinero__grupo" aria-label="Billetes">
        <h4 className="contador-dinero__titulo">Billetes <small>{formatoNumero(unidades(denominaciones.billetes))}</small></h4>
        <ul>{denominaciones.billetes.map(fila)}</ul>
      </section>
      <section className="contador-dinero__grupo" aria-label="Monedas">
        <h4 className="contador-dinero__titulo">Monedas <small>{formatoNumero(unidades(denominaciones.monedas))}</small></h4>
        <ul>{denominaciones.monedas.map(fila)}</ul>
      </section>
    </div>
  );
}

export default ContadorDinero;
