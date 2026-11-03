// Fechas siempre en hora de Colombia, sin importar la zona horaria del equipo

export const ZONA_HORARIA = 'America/Bogota';

/**
 * Convierte lo que llega de la API a Date.
 * La API envía 'AAAA-MM-DD HH:mm:ss' en hora de Colombia, sin zona: se le agrega -05:00
 * para que no se interprete con la zona del navegador.
 */
export const aFecha = (valor) => {
  if (!valor) return null;
  if (valor instanceof Date) return valor;
  if (typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}(:\d{2})?)?$/.test(valor)) {
    const [dia, hora = '00:00:00'] = valor.split(' ');
    return new Date(`${dia}T${hora.length === 5 ? `${hora}:00` : hora}-05:00`);
  }
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
};

const crearFormato = (opciones) => new Intl.DateTimeFormat('es-CO', { timeZone: ZONA_HORARIA, ...opciones });

const fmtFecha = crearFormato({ day: '2-digit', month: '2-digit', year: 'numeric' });
const fmtFechaLarga = crearFormato({ day: 'numeric', month: 'long', year: 'numeric' });
const fmtHora = crearFormato({ hour: '2-digit', minute: '2-digit', hour12: true });

const usar = (formato) => (valor) => {
  const fecha = aFecha(valor);
  return fecha ? formato.format(fecha) : '—';
};

// 02/11/2026
export const formatearFecha = usar(fmtFecha);
// 2 de noviembre de 2026
export const formatearFechaLarga = usar(fmtFechaLarga);
// 5:18 p. m.
export const formatearHora = usar(fmtHora);
// 02/11/2026 5:18 p. m.
export const formatearFechaHora = (valor) => {
  const fecha = aFecha(valor);
  return fecha ? `${fmtFecha.format(fecha)} ${fmtHora.format(fecha)}` : '—';
};

// Fecha de hoy en Colombia como 'AAAA-MM-DD' (para filtros y campos type="date")
export const hoyBogota = () => new Date().toLocaleDateString('sv-SE', { timeZone: ZONA_HORARIA });
