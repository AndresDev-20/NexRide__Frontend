import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Icon from '../../../../components/Icon/Icon';
import ReciboAcciones from '../ReciboAcciones/ReciboAcciones';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './ReciboExitoso.css';
import { origenCuenta } from '../../utils/origenCuenta';

/**
 * Después de registrar un abono (y del check animado): lo abonado, lo que queda debiendo
 * (o "a paz y salvo"), las ventas que recibieron el abono y el recibo para imprimir.
 */
function ReciboExitoso({ recibo, onCerrar }) {
  if (!recibo) return null;
  const pazYSalvo = recibo.saldoCliente === 0;

  return (
    <Modal
      abierto
      onClose={onCerrar}
      titulo={`Recibo ${recibo.numero}`}
      descripcion={`${recibo.cliente?.nombre ?? ''} · ${recibo.metodoPago?.nombre ?? ''}`}
      tamano="lg"
      pie={<Button tamano="lg" icono="check" anchoCompleto onClick={onCerrar}>Listo</Button>}
    >
      <div className="recibo-exitoso">
        <div className="recibo-exitoso__cifras">
          <div className="recibo-exitoso__abonado">
            <span><Icon nombre="wallet" tamano={16} /> Abonó</span>
            <strong className="tabular">{formatoMoneda(recibo.valor)}</strong>
          </div>
          <div className={cx('recibo-exitoso__saldo', pazYSalvo && 'recibo-exitoso__saldo--paz')}>
            <span>{pazYSalvo ? <><Icon nombre="check-circle" tamano={16} /> ¡A paz y salvo!</> : 'Queda debiendo'}</span>
            <strong className="tabular">{formatoMoneda(recibo.saldoCliente)}</strong>
          </div>
        </div>

        <ul className="recibo-exitoso__ventas">
          {recibo.abonos.map((a) => (
            <li key={a.id}>
              <span>{origenCuenta(a.cuenta).titulo} <strong>{origenCuenta(a.cuenta).numero}</strong></span>
              <span className="tabular">
                {formatoMoneda(a.valor)}
                <small>{a.saldoDespues === 0 ? 'pagada' : `queda ${formatoMoneda(a.saldoDespues)}`}</small>
              </span>
            </li>
          ))}
        </ul>

        <ReciboAcciones numero={recibo.numero} estado={recibo.estado} />
      </div>
    </Modal>
  );
}

export default ReciboExitoso;
