import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { EJE, ESTILO_TOOLTIP, pesosCortos, sinAnimacion } from '../../utils/graficas';
import { formatoMoneda } from '../../utils/formatoMoneda';
import './GraficaBarras.css';

/**
 * Gráfica de barras verticales (tendencia por día o por mes).
 *   <GraficaBarras datos={tendencia} ejeX="dia" clave="total" formatoEjeX={…} resaltarUltimo />
 * - `resaltarUltimo`: la última barra (hoy) va en el color de acento.
 * - `formatoEtiqueta` arma el título del tooltip (por ejemplo la fecha larga).
 */
function GraficaBarras({ datos, clave, nombre = 'Total', ejeX, formatoEjeX, formatoEtiqueta, formatoValor = formatoMoneda, formatoEjeY = pesosCortos, alto = 240, resaltarUltimo = false, etiqueta }) {
  return (
    <div className="grafica-barras" role="img" aria-label={etiqueta}>
      <ResponsiveContainer width="100%" height={alto}>
        <BarChart data={datos} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={ejeX} tickFormatter={formatoEjeX} {...EJE} minTickGap={8} />
          <YAxis tickFormatter={formatoEjeY} {...EJE} width={52} allowDecimals={false} />
          <Tooltip
            {...ESTILO_TOOLTIP}
            cursor={{ fill: 'var(--color-surface-hover)' }}
            labelFormatter={formatoEtiqueta ?? formatoEjeX}
            formatter={(valor) => [formatoValor(valor), nombre]}
          />
          <Bar dataKey={clave} name={nombre} radius={[6, 6, 0, 0]} maxBarSize={36} isAnimationActive={!sinAnimacion()} animationDuration={900}>
            {datos.map((fila, i) => (
              <Cell key={fila[ejeX]} fill={resaltarUltimo && i === datos.length - 1 ? 'var(--chart-2)' : 'var(--chart-1)'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default GraficaBarras;
