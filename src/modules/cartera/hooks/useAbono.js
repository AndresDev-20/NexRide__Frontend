import { useEffect, useRef, useState } from 'react';

// Lo que dura el check animado antes de mostrar el recibo (igual que en el punto de venta)
const DURACION_CHECK = 1300;

/**
 * Flujo de un abono: modal → check animado → recibo para imprimir.
 *
 *   const abono = useAbono({ onRegistrado: recargar });
 *   abono.abrir({ cuenta });            // abono a una venta
 *   abono.abrir({ cliente });           // abono general al cliente
 *   <FlujoAbono abono={abono} />
 *
 * `onRegistrado(recibo)` se llama apenas se registra, para recargar la pantalla de fondo.
 */
export function useAbono({ onRegistrado } = {}) {
  const [modal, setModal] = useState({ abierto: false, apertura: 0, destino: null });
  const [check, setCheck] = useState(null);
  const [recibo, setRecibo] = useState(null);
  const temporizador = useRef(null);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  const abrir = (destino) => setModal((m) => ({ abierto: true, apertura: m.apertura + 1, destino }));
  const cerrar = () => setModal((m) => ({ ...m, abierto: false }));

  const alAbonar = (nuevo) => {
    cerrar();
    setCheck(nuevo);
    onRegistrado?.(nuevo);
    temporizador.current = setTimeout(() => {
      setCheck(null);
      setRecibo(nuevo);
    }, DURACION_CHECK);
  };

  return {
    abrir,
    modal: { ...modal, onClose: cerrar, onAbonado: alAbonar },
    check,
    recibo,
    cerrarRecibo: () => setRecibo(null)
  };
}
