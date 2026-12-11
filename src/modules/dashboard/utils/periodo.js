// Textos del periodo del dashboard: etiquetas de la gráfica y con qué se compara cada cifra

const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// Opciones fijas del selector
export const PERIODOS = [
  { valor: 'hoy', etiqueta: 'Hoy' },
  { valor: 'ayer', etiqueta: 'Ayer' },
  { valor: '7d', etiqueta: '7 días' },
  { valor: '30d', etiqueta: '30 días' },
  { valor: '12m', etiqueta: '12 meses' }
];

const fecha = (valor) => new Date(`${valor}T12:00:00Z`);

// "08" → "8 a. m."; "2026-12-07" → "lun 7"; "2026-12" → "dic 26"
export const etiquetaCorta = (agrupar) => (clave) => {
  if (agrupar === 'hora') {
    const h = Number(clave);
    if (h === 0) return '12 a. m.';
    if (h === 12) return '12 m.';
    return h < 12 ? `${h} a. m.` : `${h - 12} p. m.`;
  }
  if (agrupar === 'dia') {
    const d = fecha(clave);
    return `${DIAS[d.getUTCDay()]} ${d.getUTCDate()}`;
  }
  const [anio, mes] = String(clave).split('-');
  return `${MESES[Number(mes) - 1]} ${anio.slice(2)}`;
};

// Para el tooltip: "8:00 a 8:59", "lunes 7 de diciembre", "diciembre de 2026"
export const etiquetaLarga = (agrupar) => (clave) => {
  if (agrupar === 'hora') return `De ${etiquetaCorta('hora')(clave)} a ${etiquetaCorta('hora')((Number(clave) + 1) % 24)}`;
  if (agrupar === 'dia') return fecha(clave).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const [anio, mes] = String(clave).split('-');
  return `${MESES_LARGOS[Number(mes) - 1]} de ${anio}`;
};

// Con qué se compara la variación de cada tarjeta
export const textoComparacion = (clave) => ({
  hoy: 'vs. ayer a esta hora',
  ayer: 'vs. anteayer',
  '7d': 'vs. 7 días antes',
  '30d': 'vs. 30 días antes',
  '12m': 'vs. año anterior',
  dia: 'vs. día anterior',
  mes: 'vs. mes anterior'
}[clave] ?? 'vs. periodo anterior');

// Texto corto del periodo para subtítulos: "hoy", "últimos 7 días", "diciembre de 2026"
export const textoPeriodo = (periodo) => {
  if (!periodo) return '';
  if (periodo.clave === 'dia' && !periodo.incluyeHoy) return fecha(periodo.desde).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  return periodo.titulo.charAt(0).toLowerCase() + periodo.titulo.slice(1);
};

// Los últimos 24 meses para el selector de mes (el más reciente primero)
export const ultimosMeses = (hoy, cantidad = 24) => {
  const [anio, mes] = hoy.split('-').map(Number);
  return Array.from({ length: cantidad }, (_, i) => {
    const total = anio * 12 + (mes - 1) - i;
    const a = Math.floor(total / 12);
    const m = (total % 12) + 1;
    return { valor: `${a}-${String(m).padStart(2, '0')}`, etiqueta: `${MESES_LARGOS[m - 1]} ${a}` };
  });
};
