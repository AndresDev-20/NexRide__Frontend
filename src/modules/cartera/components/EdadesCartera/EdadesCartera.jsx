import Skeleton from '../../../../components/Skeleton/Skeleton';
import { formatoMoneda, formatoNumero, formatoPorcentaje } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './EdadesCartera.css';

/**
 * Edades de cartera: una barra con el saldo repartido por días de vencida
 * (sin vencer → más de 90 días) y la leyenda con el valor de cada rango.
 * Con `onEscoger(rango)` cada rango se puede tocar para filtrar; `activo` marca el escogido.
 * `edades` = { total, rangos: [{ rango, etiqueta, cuentas, saldo, porcentaje }] } (del backend).
 */
function EdadesCartera({ edades, cargando = false, activo, onEscoger, compacto = false }) {
  if (cargando || !edades) {
    return (
      <div className="edades-cartera">
        <Skeleton forma="rectangulo" alto="0.875rem" />
        <Skeleton forma="rectangulo" alto="3rem" />
      </div>
    );
  }

  const conSaldo = edades.rangos.filter((r) => r.saldo > 0);
  const Elemento = onEscoger ? 'button' : 'div';

  return (
    <div className={cx('edades-cartera', compacto && 'edades-cartera--compacto')}>
      <div className="edades-cartera__barra" role="img" aria-label={`Edades de la cartera: ${conSaldo.map((r) => `${r.etiqueta} ${formatoMoneda(r.saldo)}`).join(', ') || 'sin saldo'}`}>
        {conSaldo.length === 0 && <span className="edades-cartera__vacia" />}
        {conSaldo.map((r) => (
          <span
            key={r.rango}
            className={cx('edades-cartera__tramo', `edades-cartera__tramo--${r.rango}`, activo && activo !== r.rango && 'edades-cartera__tramo--apagado')}
            style={{ flexGrow: r.saldo }}
          />
        ))}
      </div>

      <ul className="edades-cartera__leyenda">
        {edades.rangos.map((r, i) => (
          <li key={r.rango} style={{ '--i': i }}>
            <Elemento
              {...(onEscoger ? { type: 'button', onClick: () => onEscoger(activo === r.rango ? null : r.rango), 'aria-pressed': activo === r.rango } : {})}
              className={cx(
                'edades-cartera__rango',
                onEscoger && 'edades-cartera__rango--boton',
                activo === r.rango && 'edades-cartera__rango--activo',
                r.saldo === 0 && 'edades-cartera__rango--cero'
              )}
            >
              <span className="edades-cartera__etiqueta">
                <span className={cx('edades-cartera__punto', `edades-cartera__punto--${r.rango}`)} />
                {r.etiqueta}
              </span>
              <strong className="tabular">{formatoMoneda(r.saldo)}</strong>
              <small className="tabular">
                {formatoNumero(r.cuentas)} venta{r.cuentas === 1 ? '' : 's'}
                <span className="edades-cartera__porcentaje">{formatoPorcentaje(r.porcentaje, 0)}</span>
              </small>
            </Elemento>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default EdadesCartera;
