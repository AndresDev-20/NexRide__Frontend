import { cx } from '../../utils/clases';
import { formatoNumero } from '../../utils/formatoMoneda';
import './BarraUso.css';

/**
 * Barra de "cuánto se usa de un tope" (plan, disco, memoria).
 *   <BarraUso etiqueta="Usuarios" usado={2} maximo={3} />            → "2 de 3"
 *   <BarraUso etiqueta="Productos" usado={140} maximo={null} />      → "140 · sin límite"
 *   <BarraUso etiqueta="Disco" usado={38e9} maximo={200e9} formato={formatoBytes} />
 * Se pone amarilla desde el 75 % y roja desde el 90 %. `compacta` la hace más baja (tablas).
 */
function BarraUso({ etiqueta, usado = 0, maximo = null, formato = formatoNumero, detalle, compacta = false, className }) {
  const conLimite = maximo !== null && maximo !== undefined;
  const pct = conLimite && Number(maximo) > 0 ? Math.min(100, (Number(usado) / Number(maximo)) * 100) : 0;
  const nivel = !conLimite ? 'libre' : pct >= 90 ? 'alto' : pct >= 75 ? 'medio' : 'bajo';

  return (
    <div className={cx('barra-uso', `barra-uso--${nivel}`, compacta && 'barra-uso--compacta', className)}>
      <div className="barra-uso__cabecera">
        {etiqueta && <span className="barra-uso__etiqueta">{etiqueta}</span>}
        <span className="barra-uso__valor tabular">
          {formato(usado)}
          {conLimite ? <> de {formato(maximo)}</> : <span className="barra-uso__sin-limite"> · sin límite</span>}
        </span>
      </div>
      <div
        className="barra-uso__pista"
        role="progressbar"
        aria-label={etiqueta}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
      >
        <span className="barra-uso__relleno" style={{ transform: `scaleX(${conLimite ? pct / 100 : 0})` }} />
      </div>
      {detalle && <span className="barra-uso__detalle">{detalle}</span>}
    </div>
  );
}

export default BarraUso;
