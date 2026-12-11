import { useId } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts';
import Icon from '../../../../components/Icon/Icon';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import { useContador } from '../../../../hooks/useContador';
import { formatoMoneda, formatoNumero, formatoPorcentaje } from '../../../../utils/formatoMoneda';
import { sinAnimacion } from '../../../../utils/graficas';
import { cx } from '../../../../utils/clases';
import './TarjetaKpi.css';

// Montos grandes en corto para que quepan: 39.912.000 → "$ 39,9 M" (el valor completo va en el title)
const monedaCorta = (valor) => (Math.abs(valor) >= 10000000
  ? `$ ${(valor / 1000000).toLocaleString('es-CO', { maximumFractionDigits: 1 })} M`
  : formatoMoneda(valor));

const FORMATOS = { moneda: monedaCorta, numero: formatoNumero };

// Color de la minigráfica según el tono de la tarjeta (variables del tema)
const COLOR = {
  primary: 'var(--chart-1)',
  accent: 'var(--chart-2)',
  success: 'var(--chart-3)',
  warning: 'var(--chart-4)',
  danger: 'var(--color-danger)'
};

/**
 * Indicador principal del inicio:
 *   <TarjetaKpi titulo="Ventas totales" valor={39900000} formato="moneda" icono="chart"
 *     variacion={-13.2} comparacion="vs. ayer" detalle="23.000 anulado" serie={[...números]} />
 * - El número sube con un contador animado y la minigráfica se dibuja al entrar.
 * - `variacion`: % contra el periodo anterior (null = no hay con qué comparar).
 * - `alerta`: la tarjeta se resalta y el ícono pulsa (cartera vencida, productos agotados).
 * - `enlace`: toda la tarjeta lleva a esa pantalla.
 */
function TarjetaKpi({ titulo, valor = 0, formato = 'numero', icono, tono = 'primary', variacion, comparacion, detalle, serie, alerta = false, enlace, cargando = false, indice = 0 }) {
  const id = useId().replace(/:/g, '');
  const animado = useContador(cargando ? 0 : valor);
  const formatear = FORMATOS[formato] ?? formatoNumero;
  const conVariacion = variacion !== null && variacion !== undefined;
  const sube = conVariacion && variacion >= 0;
  const puntos = serie?.filter((v) => v !== null).map((v, i) => ({ i, v })) ?? [];
  const conSerie = puntos.length > 1 && puntos.some((p) => p.v > 0);

  const contenido = (
    <>
      <div className="tarjeta-kpi__cabeza">
        <span className="tarjeta-kpi__icono"><Icon nombre={icono} tamano={20} /></span>
        {conVariacion && !cargando && (
          <span className={cx('tarjeta-kpi__variacion', sube ? 'tarjeta-kpi__variacion--sube' : 'tarjeta-kpi__variacion--baja')} title={comparacion}>
            <Icon nombre={sube ? 'arrow-up' : 'arrow-down'} tamano={13} />
            {formatoPorcentaje(Math.abs(variacion))}
          </span>
        )}
      </div>

      <p className="tarjeta-kpi__titulo">{titulo}</p>
      {cargando ? (
        <Skeleton ancho="65%" alto="2rem" />
      ) : (
        <p className="tarjeta-kpi__valor tabular" title={formato === 'moneda' ? formatoMoneda(valor) : undefined}>{formatear(animado)}</p>
      )}
      {!cargando && (detalle || (conVariacion && comparacion)) && (
        <p className="tarjeta-kpi__detalle">{detalle ?? comparacion}</p>
      )}

      {conSerie && !cargando && (
        <div className="tarjeta-kpi__grafica" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={puntos} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`kpi-${id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLOR[tono]} stopOpacity={0.4} />
                  <stop offset="100%" stopColor={COLOR[tono]} stopOpacity={0} />
                </linearGradient>
              </defs>
              <YAxis hide domain={['dataMin', 'dataMax']} />
              <Area
                type="monotone"
                dataKey="v"
                stroke={COLOR[tono]}
                strokeWidth={2}
                fill={`url(#kpi-${id})`}
                isAnimationActive={!sinAnimacion()}
                animationDuration={1200}
                animationBegin={indice * 90 + 200}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </>
  );

  const clases = cx('tarjeta-kpi', `tarjeta-kpi--${tono}`, alerta && 'tarjeta-kpi--alerta', enlace && 'tarjeta-kpi--enlace', conSerie && 'tarjeta-kpi--con-grafica');
  const estilo = { '--stagger-index': indice };

  return enlace
    ? <Link to={enlace} className={clases} style={estilo}>{contenido}</Link>
    : <article className={clases} style={estilo}>{contenido}</article>;
}

export default TarjetaKpi;
