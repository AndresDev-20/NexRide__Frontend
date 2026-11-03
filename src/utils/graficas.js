// Ayudantes comunes de las gráficas (recharts): colores del tema y estilo del tooltip

// Colores en orden para series y porciones (variables de styles/variables.css)
export const COLORES_GRAFICA = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--chart-6)'];

// Tooltip con los colores del tema (claro u oscuro)
export const ESTILO_TOOLTIP = {
  contentStyle: {
    background: 'var(--color-bg-elevated)',
    border: '1px solid var(--color-border)',
    borderRadius: 12,
    boxShadow: 'var(--shadow-md)',
    color: 'var(--color-text)',
    fontSize: 13
  },
  labelStyle: { color: 'var(--color-text-muted)', marginBottom: 4 },
  itemStyle: { color: 'var(--color-text)' }
};

// Estilo de los ejes
export const EJE = {
  tick: { fill: 'var(--color-text-subtle)', fontSize: 11 },
  stroke: 'var(--color-border)',
  tickLine: false
};

// Pesos cortos para los ejes: 1.250.000 → "1,3 M", 45.000 → "45 k"
export const pesosCortos = (valor) => {
  const v = Number(valor) || 0;
  if (Math.abs(v) >= 1000000) return `${(v / 1000000).toLocaleString('es-CO', { maximumFractionDigits: 1 })} M`;
  if (Math.abs(v) >= 1000) return `${Math.round(v / 1000).toLocaleString('es-CO')} k`;
  return String(v);
};

// ¿El usuario pidió menos movimiento? Las gráficas no animan
export const sinAnimacion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
