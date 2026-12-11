import { useId } from 'react';
import { Area, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { COLORES_GRAFICA, EJE, ESTILO_TOOLTIP, pesosCortos, sinAnimacion } from '../../utils/graficas';
import { formatoMoneda } from '../../utils/formatoMoneda';
import './GraficaArea.css';

/**
 * Gráfica de área con degradado (y líneas opcionales para comparar).
 *   <GraficaArea datos={porHora} ejeX="hora" formatoEjeX={(h) => `${h}:00`}
 *     series={[{ clave: 'hoy', nombre: 'Hoy' }, { clave: 'ayer', nombre: 'Ayer', tipo: 'linea', punteada: true }]} />
 * - `series`: { clave, nombre, color?, tipo: 'area' | 'linea', punteada? }
 * - `formatoValor` para el tooltip (por defecto pesos) y `formatoEjeY` para el eje (pesos cortos).
 * - `formatoEtiqueta` para el título del tooltip (por defecto, el mismo del eje X).
 * Los valores null no se dibujan (por ejemplo, las horas que aún no llegan).
 */
function GraficaArea({ datos, series, ejeX, formatoEjeX, formatoEtiqueta, formatoValor = formatoMoneda, formatoEjeY = pesosCortos, alto = 260, leyenda = true, etiqueta }) {
  const id = useId().replace(/:/g, '');
  const animar = !sinAnimacion();

  return (
    <div className="grafica-area" role="img" aria-label={etiqueta}>
      <ResponsiveContainer width="100%" height={alto}>
        <ComposedChart data={datos} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={s.clave} id={`${id}-${s.clave}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color ?? COLORES_GRAFICA[i]} stopOpacity={0.45} />
                <stop offset="100%" stopColor={s.color ?? COLORES_GRAFICA[i]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={ejeX} tickFormatter={formatoEjeX} {...EJE} minTickGap={16} />
          <YAxis tickFormatter={formatoEjeY} {...EJE} width={52} allowDecimals={false} />
          <Tooltip {...ESTILO_TOOLTIP} labelFormatter={formatoEtiqueta ?? formatoEjeX} formatter={(valor, nombre) => [formatoValor(valor), nombre]} />
          {leyenda && series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: 'var(--color-text-muted)' }} />}
          {series.map((s, i) => (s.tipo === 'linea' ? (
            <Line
              key={s.clave}
              type="monotone"
              dataKey={s.clave}
              name={s.nombre}
              stroke={s.color ?? COLORES_GRAFICA[i]}
              strokeWidth={2}
              strokeDasharray={s.punteada ? '5 5' : undefined}
              dot={false}
              connectNulls={false}
              isAnimationActive={animar}
              animationDuration={1000}
            />
          ) : (
            <Area
              key={s.clave}
              type="monotone"
              dataKey={s.clave}
              name={s.nombre}
              stroke={s.color ?? COLORES_GRAFICA[i]}
              strokeWidth={2.5}
              fill={`url(#${id}-${s.clave})`}
              activeDot={{ r: 5 }}
              connectNulls={false}
              isAnimationActive={animar}
              animationDuration={1000}
            />
          )))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export default GraficaArea;
