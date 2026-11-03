import { useCallback, useEffect, useState } from 'react';

const VACIO = { lineas: [], cliente: null, observaciones: '' };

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
  imagenUrl: p.imagenUrl
});

const leer = (clave) => {
  try {
    const guardado = JSON.parse(localStorage.getItem(clave));
    return guardado && Array.isArray(guardado.lineas) ? { ...VACIO, ...guardado } : VACIO;
  } catch {
    return VACIO;
  }
};

/**
 * Carrito del punto de venta. Se guarda en el navegador (por usuario) para no perder una venta
 * a medias si se recarga la página.
 * - agregar(producto): si ya está, suma 1.
 * - cambiar(productoId, cambios): cantidad, precioUnitario (null = precio de lista) o descuento.
 */
export function useCarrito(usuarioId) {
  const clave = `nexride:pos:${usuarioId ?? 'anonimo'}`;
  const [carrito, setCarrito] = useState(() => leer(clave));

  useEffect(() => {
    try {
      if (carrito.lineas.length || carrito.cliente) localStorage.setItem(clave, JSON.stringify(carrito));
      else localStorage.removeItem(clave);
    } catch {
      // Sin almacenamiento (modo privado): el carrito funciona igual, solo no sobrevive a una recarga
    }
  }, [carrito, clave]);

  const agregar = useCallback((producto, cantidad = 1) => setCarrito((c) => {
    const existe = c.lineas.find((l) => l.producto.id === producto.id);
    const lineas = existe
      ? c.lineas.map((l) => (l.producto.id === producto.id ? { ...l, cantidad: l.cantidad + cantidad, producto: resumenProducto(producto) } : l))
      // Las nuevas van arriba: es lo primero que ve el vendedor
      : [{ producto: resumenProducto(producto), cantidad, precioUnitario: null, descuento: 0 }, ...c.lineas];
    return { ...c, lineas };
  }), []);

  const cambiar = useCallback((productoId, cambios) => setCarrito((c) => ({
    ...c,
    lineas: c.lineas.map((l) => (l.producto.id === productoId ? { ...l, ...cambios } : l))
  })), []);

  const quitar = useCallback((productoId) => setCarrito((c) => ({ ...c, lineas: c.lineas.filter((l) => l.producto.id !== productoId) })), []);
  const quitarUltimo = useCallback(() => setCarrito((c) => ({ ...c, lineas: c.lineas.slice(1) })), []);
  const ponerCliente = useCallback((cliente) => setCarrito((c) => ({ ...c, cliente })), []);
  const ponerObservaciones = useCallback((observaciones) => setCarrito((c) => ({ ...c, observaciones })), []);
  const vaciar = useCallback(() => setCarrito(VACIO), []);

  return { ...carrito, agregar, cambiar, quitar, quitarUltimo, ponerCliente, ponerObservaciones, vaciar };
}
