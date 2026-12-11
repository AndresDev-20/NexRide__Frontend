import { hoyBogota } from '../../../utils/fechas';

// 'AAAA-MM-DD' + n días → 'AAAA-MM-DD' (al mediodía UTC para no tropezar con la zona horaria)
const sumarDias = (fecha, dias) => {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
};

/**
 * Filtro del listado de cuentas para un rango de edad: cuentas abiertas cuyo vencimiento cae
 * en ese rango de días de vencida. Coincide con los rangos del backend (/cartera/edades).
 */
export const filtroDeEdad = (rango) => {
  const hoy = hoyBogota();
  const hace = (dias) => sumarDias(hoy, -dias);
  const filtros = {
    corriente: { desde: hoy },
    '1_30': { desde: hace(30), hasta: hace(1) },
    '31_60': { desde: hace(60), hasta: hace(31) },
    '61_90': { desde: hace(90), hasta: hace(61) },
    mas_90: { hasta: hace(91) }
  };
  return { estado: 'abiertas', ...filtros[rango] };
};
