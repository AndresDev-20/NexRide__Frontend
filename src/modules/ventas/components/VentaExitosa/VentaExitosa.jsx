import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Icon from '../../../../components/Icon/Icon';
import ComprobanteAcciones from '../ComprobanteAcciones/ComprobanteAcciones';
import { useAtajos } from '../../../../hooks/useAtajos';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import './VentaExitosa.css';

/**
 * Después de registrar la venta (y del check animado): número, total, el CAMBIO en grande,
 * comprobante para imprimir o enviar y el botón de nueva venta (Enter).
 */
function VentaExitosa({ venta, formatoComprobante, onNuevaVenta }) {
  // Enter = nueva venta (salvo que se esté escribiendo, por ejemplo el correo)
  useAtajos({ Enter: onNuevaVenta }, { activo: Boolean(venta) });
  if (!venta) return null;
  const esCredito = venta.tipo === 'credito';

  return (
    <Modal
      abierto
      onClose={onNuevaVenta}
      titulo={`Venta ${venta.numero}`}
      descripcion={`${venta.cliente?.nombre ?? 'Consumidor final'} · ${esCredito ? 'Crédito' : 'Contado'}`}
      tamano="lg"
      pie={<Button tamano="lg" icono="plus" anchoCompleto onClick={onNuevaVenta}>Nueva venta (Enter)</Button>}
    >
      <div className="venta-exitosa">
        <div className="venta-exitosa__cifras">
          <div>
            <span>Total</span>
            <strong className="tabular">{formatoMoneda(venta.total)}</strong>
          </div>
          {venta.cambio > 0 && (
            <div className="venta-exitosa__cambio">
              <span><Icon nombre="wallet" tamano={16} /> Cambio</span>
              <strong className="tabular">{formatoMoneda(venta.cambio)}</strong>
            </div>
          )}
          {esCredito && venta.cuentaPorCobrar && (
            <div className="venta-exitosa__credito">
              <span>Queda debiendo</span>
              <strong className="tabular">{formatoMoneda(venta.cuentaPorCobrar.saldo)}</strong>
            </div>
          )}
        </div>
        <ComprobanteAcciones venta={venta} formatoInicial={formatoComprobante} />
      </div>
    </Modal>
  );
}

export default VentaExitosa;
