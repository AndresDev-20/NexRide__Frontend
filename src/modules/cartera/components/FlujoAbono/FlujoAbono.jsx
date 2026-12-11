import CheckExito from '../../../../components/CheckExito/CheckExito';
import AbonoModal from '../AbonoModal/AbonoModal';
import ReciboExitoso from '../ReciboExitoso/ReciboExitoso';
import { formatoMoneda } from '../../../../utils/formatoMoneda';

/**
 * Las tres piezas del flujo de un abono (ver hooks/useAbono.js): el modal para registrarlo,
 * el check animado y el recibo listo para imprimir.
 */
function FlujoAbono({ abono }) {
  const { modal, check, recibo, cerrarRecibo } = abono;

  return (
    <>
      <AbonoModal
        key={modal.apertura}
        abierto={modal.abierto}
        destino={modal.destino}
        onClose={modal.onClose}
        onAbonado={modal.onAbonado}
      />
      <CheckExito
        visible={Boolean(check)}
        titulo="¡Abono registrado!"
        detalle={check && `${check.numero} · ${formatoMoneda(check.valor)}`}
      />
      <ReciboExitoso recibo={recibo} onCerrar={cerrarRecibo} />
    </>
  );
}

export default FlujoAbono;
