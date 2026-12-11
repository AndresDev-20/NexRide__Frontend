/**
 * Cuentas del carrito para verlas en vivo. Son las MISMAS fórmulas del backend
 * (services/ventas.service.js); al registrar, el backend vuelve a calcular todo.
 * El precio de los productos ya incluye el IVA.
 */

const redondear = (valor) => Math.round((Number(valor) + Number.EPSILON) * 100) / 100;

// Identifica una línea: el mismo producto suelto y por caja son líneas distintas
export const claveLinea = (linea) => `${linea.producto.id}|${linea.presentacion?.id ?? 'und'}`;

// Precio de lista: el de la caja si se vende por caja; si no, el de la unidad
export const precioListaDe = (linea) => (linea.presentacion ? linea.presentacion.precioVenta : linea.producto.precioVenta);

// Precio que se cobra: el escrito por el vendedor o el de lista
export const precioDe = (linea) => (linea.precioUnitario ?? precioListaDe(linea));

// Unidades que saca del stock: 2 cajas de 20 = 40
export const unidadesDe = (linea) => linea.cantidad * (linea.presentacion?.unidades ?? 1);

// Unidades de cada producto en todo el carrito (sueltas + cajas): para avisar si no alcanza el stock
// Líneas del carrito → items para la API (venta o pedido): precio y descuento solo si se cambiaron
export const itemsDeCarrito = (lineas) => lineas.map((l) => ({
  productoId: l.producto.id,
  ...(l.presentacion ? { presentacionId: l.presentacion.id } : {}),
  cantidad: l.cantidad,
  ...(l.precioUnitario !== null ? { precioUnitario: l.precioUnitario } : {}),
  ...(l.descuento ? { descuento: l.descuento } : {})
}));

export const unidadesPorProducto = (lineas) => lineas.reduce((mapa, l) => mapa.set(l.producto.id, (mapa.get(l.producto.id) ?? 0) + unidadesDe(l)), new Map());

/**
 * Una línea: subtotal = cantidad × precio; total = subtotal − descuento; IVA incluido en el total.
 * `unidadesProducto`: todas las unidades de ese producto en el carrito (por defecto, solo esta línea).
 */
export const calcularLinea = (linea, unidadesProducto = unidadesDe(linea)) => {
  const subtotal = redondear(linea.cantidad * precioDe(linea));
  const descuento = redondear(linea.descuento || 0);
  const total = redondear(subtotal - descuento);
  const ivaPorcentaje = Number(linea.producto.iva) || 0;
  return {
    subtotal,
    descuento,
    total,
    iva: ivaPorcentaje > 0 ? redondear(total - total / (1 + ivaPorcentaje / 100)) : 0,
    sinStock: unidadesProducto > linea.producto.stock,
    descuentoInvalido: descuento > subtotal
  };
};

export const calcularCarrito = (lineas) => {
  const porProducto = unidadesPorProducto(lineas);
  return lineas.reduce((t, linea) => sumarLinea(t, linea, calcularLinea(linea, porProducto.get(linea.producto.id))), {
    subtotal: 0, descuento: 0, iva: 0, total: 0, unidades: 0, problemas: false
  });
};

const sumarLinea = (t, linea, c) => {
  return {
    subtotal: redondear(t.subtotal + c.subtotal),
    descuento: redondear(t.descuento + c.descuento),
    iva: redondear(t.iva + c.iva),
    total: redondear(t.total + c.total),
    unidades: t.unidades + unidadesDe(linea),
    problemas: t.problemas || c.sinStock || c.descuentoInvalido
  };
};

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

/**
 * Venta por financiera: el recargo va en pesos enteros, igual que en el backend
 * (services/financieras.service.js). 10 % de $ 10.000 → recargo $ 1.000, cliente paga $ 11.000.
 */
export const calcularFinanciacion = (total, porcentaje) => {
  const recargo = Math.round((Number(total) * (Number(porcentaje) || 0)) / 100);
  return { recargo, totalCliente: redondear(Number(total) + recargo) };
};

// "2027-01-31" + 1 mes → "2027-02-28" (si el mes no tiene ese día, queda el último)
const sumarMeses = (fecha, meses) => {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const destino = new Date(Date.UTC(anio, mes - 1 + meses, 1));
  const ultimo = new Date(Date.UTC(destino.getUTCFullYear(), destino.getUTCMonth() + 1, 0)).getUTCDate();
  destino.setUTCDate(Math.min(dia, ultimo));
  return destino.toISOString().slice(0, 10);
};

// Cuotas mensuales desde la primera fecha: [{ fecha, valor }]
export const fechasDeCuotas = (primeraFecha, numero, valor) => Array.from({ length: numero }, (_, i) => ({
  fecha: sumarMeses(primeraFecha, i),
  valor
}));
