import { useCallback, useEffect, useState } from 'react';
import { claveLinea } from '../utils/calculosVenta';
import { useAuth } from '../../../hooks/useAuth';

// `pedido`: el pedido a caja que se está cobrando ({ id, numero, vendedor, observaciones }) o null
const VACIO = { lineas: [], cliente: null, observaciones: '', pedido: null };

// Del producto solo se guarda lo que necesita el carrito (si cambia, el backend manda)
const resumenProducto = (p) => ({
  id: p.id,
  nombre: p.nombre,
  referencia: p.referencia,
  codigoBarras: p.codigoBarras,
  precioVenta: p.precioVenta,
  iva: p.iva,
  stock: p.stock,
  unidad: p.unidad,
  imagenUrl: p.imagenUrl,
  vendePorUnidad: p.vendePorUnidad ?? true,
  presentaciones: (p.presentaciones || []).map(({ id, nombre, unidades, precioVenta }) => ({ id, nombre, unidades, precioVenta }))
});

// Del producto se guarda solo lo que necesita la línea: { id, nombre, unidades, precioVenta }
const resumenPresentacion = (p) => (p ? { id: p.id, nombre: p.nombre, unidades: p.unidades, precioVenta: p.precioVenta } : null);

const leer = (clave) => {
  try {
    const guardado = JSON.parse(localStorage.getItem(clave));
    return guardado && Array.isArray(guardado.lineas) ? { ...VACIO, ...guardado } : VACIO;
  } catch {
    return VACIO;
  }
};

/**
 * Carrito del punto de venta, del pedido a caja y del cobro de pedidos. Se guarda en el navegador
 * (por empresa, por usuario y por `espacio`: 'pos', 'pedido' o 'cobro', para que no se mezclen) y así no se
 * pierde una venta a medias si se recarga la página.
 * Cada línea es un producto en una presentación: suelto (presentacion = null) o por caja.
 * El mismo producto puede ir en dos líneas (una suelta y otra por caja). Las líneas se
 * identifican con claveLinea(): "productoId|presentacionId" o "productoId|und".
 * - agregar(producto, presentacion?): si esa línea ya está, suma 1.
 * - cambiar(clave, cambios): cantidad, precioUnitario (null = precio de lista) o descuento.
 * - cambiarPresentacion(clave, presentacion): pasa la línea a otra presentación (o a suelto);
 *   si esa línea ya existía, se suman.
 * - cargarPedido(pedido): reemplaza el carrito con un pedido a caja (lo cobra el cajero).
 */
export function useCarrito(usuarioId, espacio = 'pos') {
  // Multiempresa: el carrito de una empresa no aparece en otra
  const { empresa } = useAuth();
  const clave = `nexride:${espacio}:${empresa?.uuid ?? 'sin-empresa'}:${usuarioId ?? 'anonimo'}`;
  const [carrito, setCarrito] = useState(() => leer(clave));

  useEffect(() => {
    try {
      if (carrito.lineas.length || carrito.cliente || carrito.pedido) localStorage.setItem(clave, JSON.stringify(carrito));
      else localStorage.removeItem(clave);
    } catch {
      // Sin almacenamiento (modo privado): el carrito funciona igual, solo no sobrevive a una recarga
    }
  }, [carrito, clave]);

  const agregar = useCallback((producto, presentacion = null, cantidad = 1) => setCarrito((c) => {
    const nueva = { producto: resumenProducto(producto), presentacion: resumenPresentacion(presentacion), cantidad, precioUnitario: null, descuento: 0 };
    const clave = claveLinea(nueva);
    const existe = c.lineas.find((l) => claveLinea(l) === clave);
    const lineas = existe
      ? c.lineas.map((l) => (claveLinea(l) === clave ? { ...l, cantidad: l.cantidad + cantidad, producto: nueva.producto, presentacion: nueva.presentacion } : l))
      // Las nuevas van arriba: es lo primero que ve el vendedor
      : [nueva, ...c.lineas];
    return { ...c, lineas };
  }), []);

  const cambiar = useCallback((clave, cambios) => setCarrito((c) => ({
    ...c,
    lineas: c.lineas.map((l) => (claveLinea(l) === clave ? { ...l, ...cambios } : l))
  })), []);

  const cambiarPresentacion = useCallback((clave, presentacion) => setCarrito((c) => {
    const actual = c.lineas.find((l) => claveLinea(l) === clave);
    if (!actual) return c;
    // El precio escrito a mano era de la otra presentación: vuelve al de lista
    const movida = { ...actual, presentacion: resumenPresentacion(presentacion), precioUnitario: null, descuento: 0 };
    const destino = c.lineas.find((l) => l !== actual && claveLinea(l) === claveLinea(movida));
    const lineas = destino
      ? c.lineas.filter((l) => l !== actual).map((l) => (l === destino ? { ...l, cantidad: l.cantidad + actual.cantidad } : l))
      : c.lineas.map((l) => (l === actual ? movida : l));
    return { ...c, lineas };
  }), []);

  const quitar = useCallback((clave) => setCarrito((c) => ({ ...c, lineas: c.lineas.filter((l) => claveLinea(l) !== clave) })), []);
  const quitarUltimo = useCallback(() => setCarrito((c) => ({ ...c, lineas: c.lineas.slice(1) })), []);
  const ponerCliente = useCallback((cliente) => setCarrito((c) => ({ ...c, cliente })), []);
  const ponerObservaciones = useCallback((observaciones) => setCarrito((c) => ({ ...c, observaciones })), []);
  const vaciar = useCallback(() => setCarrito(VACIO), []);

  const cargarPedido = useCallback((pedido) => setCarrito({
    lineas: pedido.detalles.map((d) => ({
      producto: resumenProducto(d.producto),
      presentacion: resumenPresentacion(d.presentacion),
      cantidad: d.cantidad,
      precioUnitario: d.precioUnitario,
      descuento: d.descuento
    })),
    cliente: pedido.cliente ?? null,
    observaciones: pedido.observaciones ?? '',
    pedido: { id: pedido.id, numero: pedido.numero, vendedor: pedido.vendedor, observaciones: pedido.observaciones }
  }), []);

  return { ...carrito, agregar, cambiar, cambiarPresentacion, quitar, quitarUltimo, ponerCliente, ponerObservaciones, vaciar, cargarPedido };
}
