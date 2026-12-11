// Ayudantes del calendario de gastos (todo con fechas 'AAAA-MM-DD', sin zonas horarias)
import { sumarDias } from '../../../utils/fechas';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// '2026-11' → 'Noviembre 2026'
export const nombreDelMes = (mes) => {
  const [anio, m] = mes.split('-').map(Number);
  const nombre = MESES[m - 1];
  return `${nombre.charAt(0).toUpperCase()}${nombre.slice(1)} ${anio}`;
};

// '2026-11' + 1 → '2026-12'
export const sumarMeses = (mes, n) => {
  const [anio, m] = mes.split('-').map(Number);
  const total = anio * 12 + (m - 1) + n;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
};

// Primer y último día de un mes: { desde, hasta }
export const rangoDelMes = (mes) => {
  const [anio, m] = mes.split('-').map(Number);
  const ultimo = new Date(Date.UTC(anio, m, 0)).getUTCDate();
  return { desde: `${mes}-01`, hasta: `${mes}-${String(ultimo).padStart(2, '0')}` };
};

/**
 * Días que se ven en la cuadrícula: semanas completas de lunes a domingo, con los días del mes
 * anterior y del siguiente para rellenar. [{ fecha, delMes }]
 */
export const diasDelCalendario = (mes) => {
  const { desde, hasta } = rangoDelMes(mes);
  // getUTCDay: 0 domingo … 6 sábado → semanas que empiezan el lunes
  const antes = (new Date(`${desde}T12:00:00Z`).getUTCDay() + 6) % 7;
  const despues = 6 - ((new Date(`${hasta}T12:00:00Z`).getUTCDay() + 6) % 7);
  const inicio = sumarDias(desde, -antes);
  const total = Number(hasta.slice(8, 10)) + antes + despues;
  return Array.from({ length: total }, (_, i) => {
    const fecha = sumarDias(inicio, i);
    return { fecha, delMes: fecha.startsWith(mes) };
  });
};
