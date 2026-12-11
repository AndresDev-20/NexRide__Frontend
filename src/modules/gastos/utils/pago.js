/**
 * Convierte los campos del pago del formulario (ver CamposPagoGasto) en lo que espera la API.
 * - desdeCaja solo se manda con efectivo (el backend rechaza "desde la caja" con otro método).
 * - La fecha de pago solo se manda si el pago no sale de la caja (desde la caja siempre es hoy).
 */
export const datosPago = (valores, metodos, caja) => {
  const metodo = metodos.find((m) => String(m.id) === String(valores.metodoPagoId));
  const esEfectivo = Boolean(metodo?.afectaCaja);
  const desdeCaja = esEfectivo && Boolean(valores.desdeCaja) && caja.abierta !== false;
  return {
    metodoPagoId: Number(valores.metodoPagoId),
    referencia: valores.referencia?.trim() || null,
    desdeCaja: esEfectivo ? desdeCaja : undefined,
    fechaPago: desdeCaja ? undefined : valores.fechaPago || undefined
  };
};

// Valores iniciales de los campos del pago: efectivo desde la caja si se puede
export const pagoInicial = (metodos, hoy) => {
  const efectivo = metodos.find((m) => m.afectaCaja);
  return { metodoPagoId: efectivo ? String(efectivo.id) : '', referencia: '', desdeCaja: true, fechaPago: hoy };
};
