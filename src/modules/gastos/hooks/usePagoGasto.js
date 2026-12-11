import { useEffect, useRef, useState } from 'react';
import { useToast } from '../../../hooks/useToast';
import { formatoMoneda } from '../../../utils/formatoMoneda';

// Lo que dura el check animado (igual que en el punto de venta y en cartera)
const DURACION_CHECK = 1300;

/**
 * Flujo de pagar un gasto: modal → check animado → aviso.
 *   const pago = usePagoGasto({ onPagado: recargar });
 *   pago.abrir(gasto);
 *   <PagoGastoModal key={pago.modal.apertura} {...pago.modal} />  <CheckExito {...pago.check} />
 * `onPagado(gasto)` se llama apenas se registra, para recargar la pantalla de fondo.
 */
export function usePagoGasto({ onPagado } = {}) {
  const toast = useToast();
  const [modal, setModal] = useState({ abierto: false, apertura: 0, gasto: null });
  const [check, setCheck] = useState(null);
  const temporizador = useRef(null);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  const abrir = (gasto) => setModal((m) => ({ abierto: true, apertura: m.apertura + 1, gasto }));
  const cerrar = () => setModal((m) => ({ ...m, abierto: false }));

  const alPagar = (pagado, mensaje) => {
    cerrar();
    setCheck(pagado);
    onPagado?.(pagado);
    temporizador.current = setTimeout(() => {
      setCheck(null);
      toast.exito(pagado.descripcion, { titulo: mensaje });
    }, DURACION_CHECK);
  };

  return {
    abrir,
    modal: { ...modal, onClose: cerrar, onPagado: alPagar },
    check: {
      visible: Boolean(check),
      titulo: '¡Gasto pagado!',
      detalle: check && `${formatoMoneda(check.monto)}${check.desdeCaja ? ' · salió de la caja' : ''}`
    }
  };
}
