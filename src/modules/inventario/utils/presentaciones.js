// Ayudantes para las presentaciones de un producto ("Caja x 20").
// El stock y el costo siempre van en unidades; la presentación dice cuántas trae.
import { formatoNumero } from '../../../utils/formatoMoneda';

// Fila nueva del editor de presentaciones (formulario)
export const PRESENTACION_VACIA = { nombre: 'Caja', unidades: '', precioVenta: null, codigoBarras: '' };

// { nombre: 'Caja', unidades: 20 } → "Caja x 20"
export const etiquetaPresentacion = (p) => `${p.nombre} x ${formatoNumero(p.unidades)}`;

// "Caja" → "Cajas", "Blister" → "Blisteres"
export const plural = (nombre) => `${nombre}${/[aeiouAEIOU]$/.test(nombre) ? 's' : 'es'}`;

// La presentación más grande: con ella se cuenta el stock en cajas
export const presentacionMayor = (presentaciones = []) => presentaciones.reduce((mayor, p) => (!mayor || p.unidades > mayor.unidades ? p : mayor), null);

// "caja" / "cajas" en minúscula, según la cantidad
export const nombreDe = (n, presentacion) => {
  const nombre = presentacion.nombre.toLowerCase();
  return n === 1 ? nombre : plural(nombre);
};

// "1 caja" / "19 cajas"
export const cantidadDe = (n, presentacion) => `${formatoNumero(n)} ${nombreDe(n, presentacion)}`;

/**
 * 45 unidades con caja de 20 → "2 cajas + 5 sueltas". Con `presentacion` usa esa caja; si no, la más grande.
 * Sin cajas o sin stock → null. Sirve para que el vendedor vea cuántas cajas completas hay.
 */
export const desgloseStock = (stock, presentaciones = [], presentacion = presentacionMayor(presentaciones)) => {
  if (!presentacion || !stock || stock <= 0) return null;
  const completas = Math.floor(stock / presentacion.unidades);
  const sueltas = stock % presentacion.unidades;
  const partes = [cantidadDe(completas, presentacion)];
  if (sueltas) partes.push(`${formatoNumero(sueltas)} suelta${sueltas === 1 ? '' : 's'}`);
  return partes.join(' + ');
};

// Margen sobre el precio: de cada $100 vendidos, cuánto es ganancia. null si no se puede calcular
export const margenDe = (precio, costo) => (precio > 0 && costo > 0 ? ((precio - costo) / precio) * 100 : null);

// Detalle de venta o compra hecho por caja → "Caja x 20 = 40 und". Por unidad → null
export const presentacionDetalle = (d) => (d.presentacionId || (d.unidadesPresentacion ?? 1) > 1
  ? `${d.presentacionNombre ?? 'Caja'} x ${formatoNumero(d.unidadesPresentacion)} = ${formatoNumero(d.cantidad)} und`
  : null);

// Cantidad que se vendió o compró, en cajas si fue por caja (cantidad siempre va en unidades)
export const cantidadDetalle = (d) => d.cantidadPresentacion ?? d.cantidad;
