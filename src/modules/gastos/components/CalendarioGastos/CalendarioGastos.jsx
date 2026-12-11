import Button from '../../../../components/Button/Button';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFechaLarga, hoyBogota } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import { diasDelCalendario, nombreDelMes } from '../../utils/calendario';
import './CalendarioGastos.css';

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MAX_POR_DIA = 3;

// Color de cada gasto en el calendario según su semáforo
const tono = (g) => ({ vencida: 'vencido', por_vencer: 'pronto', al_dia: 'pendiente', pagado: 'pagado' }[g.semaforo] ?? 'pendiente');

/**
 * Calendario del mes con los gastos el día en que vencen: rojo vencido, amarillo vence pronto,
 * azul pendiente y verde pagado. Flechas para cambiar de mes; "Hoy" vuelve al mes actual.
 * En celular se ve como una lista agrupada por día (solo los días con gastos).
 * `mes` = 'AAAA-MM'; `gastos` = los que vencen en ese mes (sin los anulados).
 */
function CalendarioGastos({ mes, gastos, cargando, error, onReintentar, onCambiarMes, onVer }) {
  const hoy = hoyBogota();
  const porDia = new Map();
  gastos.forEach((g) => porDia.set(g.fechaVencimiento, [...(porDia.get(g.fechaVencimiento) ?? []), g]));
  const dias = diasDelCalendario(mes);
  const conGastos = [...porDia.keys()].sort();
  const totalMes = gastos.reduce((suma, g) => suma + g.monto, 0);

  const chip = (g) => (
    <li key={g.id}>
      <button type="button" className={cx('calendario-gastos__chip', `calendario-gastos__chip--${tono(g)}`)} onClick={() => onVer(g)} title={`${g.descripcion} · ${formatoMoneda(g.monto)}`}>
        <span className="calendario-gastos__chip-texto">{g.descripcion}</span>
        <span className="calendario-gastos__chip-monto tabular">{formatoMoneda(g.monto)}</span>
      </button>
    </li>
  );

  return (
    <div className="calendario-gastos">
      <div className="calendario-gastos__barra">
        <div className="calendario-gastos__mes">
          <Button variante="ghost" tamano="sm" icono="chevron-left" aria-label="Mes anterior" onClick={() => onCambiarMes(-1)} />
          <h3>{nombreDelMes(mes)}</h3>
          <Button variante="ghost" tamano="sm" icono="chevron-right" aria-label="Mes siguiente" onClick={() => onCambiarMes(1)} />
          {mes !== hoy.slice(0, 7) && <Button variante="secondary" tamano="sm" onClick={() => onCambiarMes(0)}>Hoy</Button>}
        </div>
        <span className="calendario-gastos__total">Vence en el mes: <strong className="tabular">{formatoMoneda(totalMes)}</strong></span>
      </div>

      <ul className="calendario-gastos__leyenda" aria-label="Colores">
        <li><span className="calendario-gastos__punto calendario-gastos__punto--vencido" /> Vencido</li>
        <li><span className="calendario-gastos__punto calendario-gastos__punto--pronto" /> Vence pronto</li>
        <li><span className="calendario-gastos__punto calendario-gastos__punto--pendiente" /> Pendiente</li>
        <li><span className="calendario-gastos__punto calendario-gastos__punto--pagado" /> Pagado</li>
      </ul>

      {error && <EmptyState compacto variante="error" descripcion={error.message} onReintentar={onReintentar} />}
      {!error && cargando && <Skeleton forma="rectangulo" alto="22rem" />}

      {!error && !cargando && (
        <>
          {/* Tablet en adelante: la cuadrícula del mes */}
          <div className="calendario-gastos__grilla" role="grid" aria-label={`Vencimientos de ${nombreDelMes(mes)}`}>
            {DIAS_SEMANA.map((d) => <span key={d} className="calendario-gastos__dia-semana" role="columnheader">{d}</span>)}
            {dias.map(({ fecha, delMes }, i) => {
              const delDia = porDia.get(fecha) ?? [];
              return (
                <div
                  key={fecha}
                  role="gridcell"
                  className={cx('calendario-gastos__celda', !delMes && 'calendario-gastos__celda--fuera', fecha === hoy && 'calendario-gastos__celda--hoy')}
                  style={{ '--i': i }}
                >
                  <span className="calendario-gastos__numero">{Number(fecha.slice(8, 10))}</span>
                  {delDia.length > 0 && (
                    <ul className="calendario-gastos__chips">
                      {delDia.slice(0, MAX_POR_DIA).map(chip)}
                      {delDia.length > MAX_POR_DIA && <li className="calendario-gastos__mas">+{delDia.length - MAX_POR_DIA} más</li>}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          {/* Celular: lista por día */}
          <div className="calendario-gastos__lista">
            {conGastos.length === 0 && <EmptyState compacto icono="check-circle" titulo="Nada vence este mes" />}
            {conGastos.map((fecha) => (
              <section key={fecha} className={cx('calendario-gastos__grupo', fecha === hoy && 'calendario-gastos__grupo--hoy')}>
                <h4>{fecha === hoy ? 'Hoy · ' : ''}{formatearFechaLarga(fecha)}</h4>
                <ul className="calendario-gastos__chips">{porDia.get(fecha).map(chip)}</ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default CalendarioGastos;
