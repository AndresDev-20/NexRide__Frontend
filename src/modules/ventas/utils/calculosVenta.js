/**
 * Cuentas del carrito para verlas en vivo. Son las MISMAS fórmulas del backend
 * (services/ventas.service.js); al registrar, el backend vuelve a calcular todo.
 * El precio de los productos ya incluye el IVA.
 */

const redondear = (valor) => Math.round((Number(valor) + Number.EPSILON) * 100) / 100;

// Precio que se cobra: el escrito por el vendedor o el de lista del producto
export const precioDe = (linea) => (linea.precioUnitario ?? linea.producto.precioVenta);

// Una línea: subtotal = cantidad × precio; total = subtotal − descuento; IVA incluido en el total
export const calcularLinea = (linea) => {
  const subtotal = redondear(linea.cantidad * precioDe(linea));
  const descuento = redondear(linea.descuento || 0);
  const total = redondear(subtotal - descuento);
  const ivaPorcentaje = Number(linea.producto.iva) || 0;
  return {
    subtotal,
    descuento,
    total,
    iva: ivaPorcentaje > 0 ? redondear(total - total / (1 + ivaPorcentaje / 100)) : 0,
    sinStock: linea.cantidad > linea.producto.stock,
    descuentoInvalido: descuento > subtotal
  };
};

export const calcularCarrito = (lineas) => lineas.reduce((t, linea) => {
  const c = calcularLinea(linea);
  return {
    subtotal: redondear(t.subtotal + c.subtotal),
    descuento: redondear(t.descuento + c.descuento),
    iva: redondear(t.iva + c.iva),
    total: redondear(t.total + c.total),
    unidades: t.unidades + linea.cantidad,
    problemas: t.problemas || c.sinStock || c.descuentoInvalido
  };
}, { subtotal: 0, descuento: 0, iva: 0, total: 0, unidades: 0, problemas: false });

// "2026-11-02" + 30 días → "2026-12-02"
export const sumarDias = (fecha, dias) => {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + Number(dias || 0));
  return d.toISOString().slice(0, 10);
};

/**
 * Billetes rápidos para el pago en efectivo: el valor exacto y los siguientes montos
 * redondos que alcanzan (por ejemplo, para $ 42.300: exacto, $ 45.000, $ 50.000 y $ 100.000).
 */
export const billetesRapidos = (total) => {
  if (total <= 0) return [];
  const opciones = new Set([total]);
  [1000, 5000, 10000, 50000, 100000].forEach((paso) => {
    const redondo = Math.ceil(total / paso) * paso;
    if (redondo > total) opciones.add(redondo);
  });
  return [...opciones].sort((a, b) => a - b).slice(0, 5);
};
