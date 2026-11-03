/**
 * Cálculos de una compra para mostrarlos en vivo mientras se arma.
 * Son las MISMAS fórmulas del backend (services/compras.service.js e inventario.service.js);
 * el backend vuelve a calcular todo al guardar, esto es solo la vista previa.
 */

// Redondea a 2 decimales sin errores de coma flotante
export const redondear = (valor) => Math.round((Number(valor) + Number.EPSILON) * 100) / 100;

const sumarDias = (fecha, dias) => {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + Number(dias || 0));
  return d.toISOString().slice(0, 10);
};

/**
 * Una línea: { cantidad, costoUnitario, descuento, ivaPorcentaje }
 * subtotal = cantidad × costo − descuento; IVA sobre el subtotal;
 * costoNeto = subtotal / cantidad (con descuento y SIN IVA): es el que entra al costo promedio.
 */
export const calcularLinea = ({ cantidad, costoUnitario, descuento, ivaPorcentaje }) => {
  const cant = Number(cantidad) || 0;
  const bruto = redondear(cant * (Number(costoUnitario) || 0));
  const desc = redondear(Number(descuento) || 0);
  const subtotal = redondear(bruto - desc);
  const iva = redondear(subtotal * (Number(ivaPorcentaje) || 0) / 100);
  return {
    bruto,
    descuento: desc,
    subtotal,
    iva,
    total: redondear(subtotal + iva),
    costoNeto: cant > 0 ? redondear(subtotal / cant) : 0,
    descuentoInvalido: desc > bruto
  };
};

export const calcularTotales = (lineas) => lineas.reduce((t, linea) => {
  const c = calcularLinea(linea);
  return {
    subtotal: redondear(t.subtotal + c.bruto),
    descuento: redondear(t.descuento + c.descuento),
    iva: redondear(t.iva + c.iva),
    total: redondear(t.total + c.total)
  };
}, { subtotal: 0, descuento: 0, iva: 0, total: 0 });

// Costo promedio ponderado después de la compra
export const costoPromedioNuevo = ({ stock, costoPromedio }, cantidad, costoNeto) => {
  const cant = Number(cantidad) || 0;
  if (cant <= 0) return costoPromedio;
  return redondear((stock * costoPromedio + cant * costoNeto) / (stock + cant));
};

// Margen sobre el precio de venta, como lo calcula el backend (de cada $100 vendidos, cuánto es ganancia)
export const margen = (precio, costo) => (precio > 0 ? Math.round(((precio - costo) / precio) * 1000) / 10 : 0);

/**
 * Precio sugerido: el que mantiene el margen actual del producto con el costo nuevo,
 * redondeado a la centena hacia arriba. Si el producto no tiene margen (precio 0 o
 * menor al costo), sugiere un 30 %.
 */
export const precioSugerido = (precioActual, costoActual, costoNuevo) => {
  const margenActual = margen(precioActual, costoActual);
  const objetivo = margenActual > 0 && margenActual < 100 ? margenActual : 30;
  const precio = costoNuevo / (1 - objetivo / 100);
  return Math.ceil(precio / 100) * 100;
};

// Margen por debajo del cual se avisa en la compra
export const MARGEN_MINIMO = 10;

export const vencimientoSugerido = (fecha, diasCredito) => sumarDias(fecha, diasCredito);
