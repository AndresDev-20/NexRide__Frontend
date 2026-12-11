import { Bar, BarChart, CartesianGrid, Cell, Legend, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { COLORES_GRAFICA, EJE, ESTILO_TOOLTIP, pesosCortos, sinAnimacion } from '../../utils/graficas';
import { formatoMoneda } from '../../utils/formatoMoneda';
import './GraficaBarras.css';

/**
 * Gráfica de barras verticales (tendencia por día o por mes).
 *   <GraficaBarras datos={tendencia} ejeX="dia" clave="total" formatoEjeX={…} resaltarUltimo />
 *   <GraficaBarras datos={meses} ejeX="etiqueta" series={[{ clave: 'actual', nombre: '2026' }, { clave: 'anterior', nombre: '2025' }]} />
 * - Una serie (`clave`): los valores negativos salen en rojo (por ejemplo, una utilidad negativa).
 * - Varias (`series`): barras lado a lado, cada una con su color y la leyenda abajo.
 * - `resaltarUltimo`: la última barra (hoy) va en el color de acento.
 * - `formatoEtiqueta` arma el título del tooltip (por ejemplo la fecha larga).
 */
function GraficaBarras({
  datos, clave, nombre = 'Total', series, ejeX, formatoEjeX, formatoEtiqueta,
  formatoValor = formatoMoneda, formatoEjeY = pesosCortos, alto = 240, resaltarUltimo = false, etiqueta
}) {
  const animar = !sinAnimacion();
  const varias = series?.length > 1;
  const hayNegativos = datos.some((fila) => (series ?? [{ clave }]).some((s) => Number(fila[s.clave]) < 0));

  return (
    <div className="grafica-barras" role="img" aria-label={etiqueta}>
      <ResponsiveContainer width="100%" height={alto}>
        <BarChart data={datos} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={ejeX} tickFormatter={formatoEjeX} {...EJE} minTickGap={8} />
          <YAxis tickFormatter={formatoEjeY} {...EJE} width={52} allowDecimals={false} />
          {hayNegativos && <ReferenceLine y={0} stroke="var(--color-border-strong)" />}
          <Tooltip
            {...ESTILO_TOOLTIP}
            cursor={{ fill: 'var(--color-surface-hover)' }}
            labelFormatter={formatoEtiqueta ?? formatoEjeX}
            formatter={(valor, nombreSerie) => [formatoValor(valor), varias ? nombreSerie : nombre]}
          />
          {varias && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: 'var(--color-text-muted)' }} />}
          {varias ? series.map((s, i) => (
            <Bar
              key={s.clave}
              dataKey={s.clave}
              name={s.nombre}
              fill={s.color ?? COLORES_GRAFICA[i]}
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
              isAnimationActive={animar}
              animationDuration={900}
            />
          )) : (
            <Bar dataKey={series?.[0]?.clave ?? clave} name={series?.[0]?.nombre ?? nombre} radius={[6, 6, 0, 0]} maxBarSize={36} isAnimationActive={animar} animationDuration={900}>
              {datos.map((fila, i) => {
                const valor = Number(fila[series?.[0]?.clave ?? clave]);
                const color = valor < 0 ? 'var(--color-danger)' : resaltarUltimo && i === datos.length - 1 ? 'var(--chart-2)' : 'var(--chart-1)';
                return <Cell key={`${fila[ejeX]}-${i}`} fill={color} />;
              })}
            </Bar>
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default GraficaBarras;
