import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { COLORES_GRAFICA, ESTILO_TOOLTIP, sinAnimacion } from '../../utils/graficas';
import { formatoMoneda, formatoPorcentaje } from '../../utils/formatoMoneda';
import './GraficaDona.css';

/**
 * Gráfica de dona con el total en el centro y la leyenda con porcentajes.
 *   <GraficaDona datos={[{ nombre: 'Efectivo', valor: 120000 }]} tituloCentro="Hoy" />
 */
function GraficaDona({ datos, tituloCentro = 'Total', formatoValor = formatoMoneda, alto = 200, etiqueta }) {
  const total = datos.reduce((suma, d) => suma + d.valor, 0);

  return (
    <div className="grafica-dona">
      <div className="grafica-dona__grafica" role="img" aria-label={etiqueta}>
        <ResponsiveContainer width="100%" height={alto}>
          <PieChart>
            <Tooltip {...ESTILO_TOOLTIP} formatter={(valor, nombre) => [formatoValor(valor), nombre]} />
            <Pie
              data={datos}
              dataKey="valor"
              nameKey="nombre"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={datos.length > 1 ? 3 : 0}
              stroke="none"
              isAnimationActive={!sinAnimacion()}
              animationDuration={900}
            >
              {datos.map((d, i) => <Cell key={d.nombre} fill={COLORES_GRAFICA[i % COLORES_GRAFICA.length]} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="grafica-dona__centro" aria-hidden="true">
          <span>{tituloCentro}</span>
          <strong className="tabular">{formatoValor(total)}</strong>
        </div>
      </div>
      <ul className="grafica-dona__leyenda">
        {datos.map((d, i) => (
          <li key={d.nombre} className="cascade-item" style={{ '--stagger-index': i }}>
            <span className="grafica-dona__punto" style={{ background: COLORES_GRAFICA[i % COLORES_GRAFICA.length] }} />
            <span className="grafica-dona__nombre">{d.nombre}</span>
            <span className="grafica-dona__valor tabular">{formatoValor(d.valor)}</span>
            <span className="grafica-dona__porcentaje tabular">{formatoPorcentaje(total ? (d.valor / total) * 100 : 0, 0)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default GraficaDona;
