// Cómo se muestra cada valor de un informe (igual que en el PDF y el Excel del backend)
import { formatoMoneda, formatoNumero, formatoPorcentaje } from '../../../utils/formatoMoneda';
import { formatearFecha } from '../../../utils/fechas';

// formato 'segun': lo decide cada fila (en comparativos cada métrica tiene el suyo)
export const formatoDe = (columna, fila) => (columna.formato === 'segun' ? fila?.formato || 'numero' : columna.formato);

// $ 1.250.000 · 1.234 · 45,3 % · 05/11/2026 · texto. Sin valor: '—'
export const textoValor = (valor, formato) => {
  if (valor === null || valor === undefined || valor === '') return '—';
  if (formato === 'moneda') return formatoMoneda(valor);
  if (formato === 'numero') return formatoNumero(valor);
  if (formato === 'porcentaje') return formatoPorcentaje(valor, 1);
  if (formato === 'fecha') return formatearFecha(String(valor).length === 10 ? valor : new Date(valor));
  return String(valor);
};

export const esNumerico = (formato) => ['moneda', 'numero', 'porcentaje', 'segun'].includes(formato);

// Ícono de cada informe (para las tarjetas del centro de informes)
export const ICONOS = {
  ventas: 'cart',
  ganancias: 'trending-up',
  productos: 'box',
  compras: 'truck',
  cartera: 'credit-card',
  caja: 'wallet',
  comparativos: 'chart'
};
