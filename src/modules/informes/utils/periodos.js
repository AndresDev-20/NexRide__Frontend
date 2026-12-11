// Atajos de fechas para los filtros de los informes (todo en 'AAAA-MM-DD', hora de Colombia)
import { hoyBogota, sumarDias, finDeMes } from '../../../utils/fechas';

export const PERIODOS = [
  { valor: 'hoy', etiqueta: 'Hoy' },
  { valor: 'semana', etiqueta: 'Esta semana' },
  { valor: 'mes', etiqueta: 'Este mes' },
  { valor: 'mesAnterior', etiqueta: 'Mes anterior' },
  { valor: 'anio', etiqueta: 'Este año' },
  { valor: 'personalizado', etiqueta: 'Otro rango' }
];

// { desde, hasta } de un atajo. La semana empieza el lunes
export const rangoDe = (periodo, hoy = hoyBogota()) => {
  const mes = hoy.slice(0, 7);
  if (periodo === 'hoy') return { desde: hoy, hasta: hoy };
  if (periodo === 'semana') {
    const diaSemana = (new Date(`${hoy}T12:00:00Z`).getUTCDay() + 6) % 7;
    return { desde: sumarDias(hoy, -diaSemana), hasta: hoy };
  }
  if (periodo === 'mesAnterior') {
    const ultimo = sumarDias(`${mes}-01`, -1);
    return { desde: `${ultimo.slice(0, 7)}-01`, hasta: finDeMes(ultimo) };
  }
  if (periodo === 'anio') return { desde: `${hoy.slice(0, 4)}-01-01`, hasta: hoy };
  return { desde: `${mes}-01`, hasta: hoy };
};

// Qué atajo corresponde a un rango (para marcarlo); si ninguno, 'personalizado'
export const periodoDe = ({ desde, hasta }, hoy = hoyBogota()) => {
  if (!desde && !hasta) return 'mes';
  const encontrado = PERIODOS.find((p) => p.valor !== 'personalizado' && rangoDe(p.valor, hoy).desde === desde && rangoDe(p.valor, hoy).hasta === hasta);
  return encontrado?.valor ?? 'personalizado';
};
