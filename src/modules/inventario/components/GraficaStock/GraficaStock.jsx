import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import { formatearFecha, formatearFechaHora } from '../../../../utils/fechas';
import { formatoNumero } from '../../../../utils/formatoMoneda';
import './GraficaStock.css';

/**
 * Evolución del stock de un producto según sus movimientos (del más viejo al más nuevo).
 * Recibe los movimientos como los devuelve la API (del más nuevo al más viejo).
 * Los colores salen de las variables CSS para que se vea bien en ambos temas.
 */
function GraficaStock({ movimientos }) {
  if (!movimientos.length) {
    return <EmptyState compacto icono="chart" titulo="Sin datos todavía" descripcion="La gráfica aparece cuando el producto tenga movimientos" />;
  }

  const puntos = [...movimientos].reverse().map((m) => ({
    fecha: m.createdAt,
    stock: m.stockNuevo
  }));

  return (
    <div className="grafica-stock" role="img" aria-label="Gráfica de la evolución del stock">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={puntos} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="grafica-stock-relleno" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-accent)" stopOpacity={0.45} />
              <stop offset="100%" stopColor="var(--color-accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="fecha" tickFormatter={formatearFecha} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11 }} stroke="var(--color-border)" minTickGap={24} />
          <YAxis allowDecimals={false} tick={{ fill: 'var(--color-text-subtle)', fontSize: 11 }} stroke="var(--color-border)" />
          <Tooltip
            labelFormatter={formatearFechaHora}
            formatter={(valor) => [formatoNumero(valor), 'Stock']}
            contentStyle={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 10, color: 'var(--color-text)' }}
          />
          <Area type="stepAfter" dataKey="stock" stroke="var(--color-accent)" strokeWidth={2} fill="url(#grafica-stock-relleno)" animationDuration={800} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default GraficaStock;
