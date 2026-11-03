import { useEffect, useState } from 'react';
import { listarMetodosPago } from '../../configuracion/services/metodosPago.service';

/**
 * Métodos de pago activos (efectivo, transferencia, Nequi…) para pagar compras y abonos.
 * Devuelve [] mientras carga o si falla.
 */
export function useMetodosPago() {
  const [metodos, setMetodos] = useState([]);

  useEffect(() => {
    let vigente = true;
    listarMetodosPago(true).then((lista) => vigente && setMetodos(lista)).catch(() => {});
    return () => {
      vigente = false;
    };
  }, []);

  return metodos;
}
