// De dónde viene una cuenta por cobrar: una venta a crédito o una deuda manual (préstamo u otro cobro)

export const esDeudaManual = (cuenta) => cuenta?.origen === 'manual';

/**
 * { titulo: 'Venta' | 'Deuda', numero, fecha, concepto } para mostrar la cuenta.
 * Las deudas manuales no tienen venta: usan su número (DEU-000001), su fecha de creación y su concepto.
 */
export const origenCuenta = (cuenta) => (esDeudaManual(cuenta) || !cuenta?.venta
  ? { titulo: 'Deuda', numero: cuenta?.numero ?? '', fecha: cuenta?.createdAt, concepto: cuenta?.concepto ?? null }
  : { titulo: 'Venta', numero: cuenta.venta.numero, fecha: cuenta.venta.fecha, concepto: null });

// "Venta CV-000012" o "Deuda DEU-000001"
export const nombreCuenta = (cuenta) => {
  const o = origenCuenta(cuenta);
  return `${o.titulo} ${o.numero}`;
};
