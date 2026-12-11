import { useCallback, useEffect, useState } from 'react';
import { obtenerEstadoCaja } from '../services/caja.service';

/**
 * ¿Hay un turno de caja abierto? Decide si se puede recibir efectivo al vender o cobrar un pedido.
 * Devuelve { cargando, abierta, nombre, recargar }: `recargar()` vuelve a consultar (después de una venta).
 */
export function useEstadoCaja() {
  const [version, setVersion] = useState(0);
  const [caja, setCaja] = useState({ cargando: true, abierta: false, nombre: '' });

  useEffect(() => {
    let vigente = true;
    obtenerEstadoCaja()
      .then((e) => vigente && setCaja({ cargando: false, abierta: Boolean(e.turno), nombre: e.turno?.caja?.nombre ?? e.caja?.nombre ?? '' }))
      .catch(() => vigente && setCaja({ cargando: false, abierta: false, nombre: '' }));
    return () => {
      vigente = false;
    };
  }, [version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  return { ...caja, recargar };
}
