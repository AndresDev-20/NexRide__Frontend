import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Badge from '../../../../components/Badge/Badge';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import AnularModal from '../../../compras/components/AnularModal/AnularModal';
import ReciboAcciones from '../ReciboAcciones/ReciboAcciones';
import { obtenerRecibo, anularRecibo } from '../../services/cartera.service';
import { usePermiso } from '../../../../hooks/usePermiso';
import { useToast } from '../../../../hooks/useToast';
import { PERMISOS } from '../../../../utils/permisos';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFechaHora } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import './ReciboDetalleModal.css';
import { nombreCuenta } from '../../utils/origenCuenta';

/**
 * Un recibo de abono: cliente, medio, quién lo recibió, cada venta abonada con el saldo que
 * dejó, el recibo para imprimir y el botón para anularlo (con motivo y el permiso).
 * `numero` null = cerrado. `onAnulado()` avisa al padre para que recargue.
 */
function ReciboDetalleModal({ numero, onClose, onAnulado }) {
  const toast = useToast();
  const puedeAnular = usePermiso(PERMISOS.CARTERA_ANULAR_ABONO);
  const [carga, setCarga] = useState({ numero: null, recibo: null, error: null });
  const [anulando, setAnulando] = useState({ abierto: false, apertura: 0 });

  useEffect(() => {
    if (!numero) return undefined;
    let vigente = true;
    obtenerRecibo(numero)
      .then((recibo) => vigente && setCarga({ numero, recibo, error: null }))
      .catch((error) => vigente && setCarga({ numero, recibo: null, error }));
    return () => {
      vigente = false;
    };
  }, [numero]);

  if (!numero) return null;
  const cargando = carga.numero !== numero;
  const { recibo, error } = carga;
  const anulado = recibo?.estado === 'anulado';
  const efectivo = recibo?.metodoPago?.afectaCaja;

  const confirmarAnulacion = async (motivo) => {
    try {
      const { recibo: actualizado, mensaje } = await anularRecibo(numero, motivo);
      setCarga({ numero, recibo: actualizado, error: null });
      setAnulando((a) => ({ ...a, abierto: false }));
      toast.exito(`El saldo del cliente volvió a subir${efectivo ? ' y el efectivo salió de la caja' : ''}`, { titulo: mensaje });
      onAnulado?.(actualizado);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <Modal
        abierto
        onClose={onClose}
        titulo={`Recibo ${numero}`}
        descripcion={recibo ? `${recibo.cliente.nombre} · ${formatearFechaHora(recibo.creadoEn)}` : undefined}
        tamano="lg"
        pie={(
          <>
            {puedeAnular && recibo && !anulado && (
              <Button variante="danger" icono="close" onClick={() => setAnulando((a) => ({ abierto: true, apertura: a.apertura + 1 }))}>Anular recibo</Button>
            )}
            <Button variante="secondary" onClick={onClose}>Cerrar</Button>
          </>
        )}
      >
        {error && <EmptyState compacto variante="error" titulo={error.status === 404 ? 'Este recibo no existe' : undefined} descripcion={error.message} />}
        {cargando && !error && (
          <div className="recibo-detalle">
            <Skeleton forma="rectangulo" alto="5rem" />
            <Skeleton forma="rectangulo" alto="16rem" />
          </div>
        )}
        {!cargando && recibo && (
          <div className="recibo-detalle">
            {anulado && (
              <p className="recibo-detalle__anulado" role="status">
                <Badge variante="danger">Anulado</Badge>
                <span className="recibo-detalle__motivo">
                  {recibo.motivoAnulacion}
                  <small>{recibo.anuladoPorUsuario?.nombre ? `${recibo.anuladoPorUsuario.nombre} · ` : ''}{formatearFechaHora(recibo.anuladoEn)}</small>
                </span>
              </p>
            )}

            <dl className="recibo-detalle__datos">
              <div>
                <dt>Valor</dt>
                <dd className={cx('tabular', 'recibo-detalle__valor', anulado && 'recibo-detalle__valor--anulado')}>{formatoMoneda(recibo.valor)}</dd>
              </div>
              <div>
                <dt>Medio de pago</dt>
                <dd>{recibo.metodoPago?.nombre}{recibo.referencia ? ` · ${recibo.referencia}` : ''}</dd>
              </div>
              <div>
                <dt>Recibió</dt>
                <dd>{recibo.usuario?.nombre ?? '—'}</dd>
              </div>
              <div>
                <dt>El cliente debe hoy</dt>
                <dd className="tabular">{formatoMoneda(recibo.saldoCliente)}</dd>
              </div>
            </dl>
            {recibo.notas && <p className="recibo-detalle__notas">Nota: {recibo.notas}</p>}

            <ul className="recibo-detalle__ventas">
              {recibo.abonos.map((a) => (
                <li key={a.id}>
                  <Link to={`/cartera/cuentas/${a.cuenta.id}`} onClick={onClose}>{nombreCuenta(a.cuenta)}</Link>
                  <span className="tabular">
                    <strong>{formatoMoneda(a.valor)}</strong>
                    <small>{a.saldoDespues === 0 ? 'la dejó pagada' : `dejó ${formatoMoneda(a.saldoDespues)}`}</small>
                  </span>
                </li>
              ))}
            </ul>
            <p className="recibo-detalle__enlace">
              <Link to={`/cartera/clientes/${recibo.cliente.id}`} onClick={onClose}>Ver el estado de cuenta de {recibo.cliente.nombre}</Link>
            </p>

            <ReciboAcciones numero={recibo.numero} estado={recibo.estado} formatoInicial="carta" />
          </div>
        )}
      </Modal>

      <AnularModal
        key={anulando.apertura}
        abierto={anulando.abierto}
        titulo={`¿Anular el recibo ${numero}?`}
        advertencia={`Se anula el abono de ${formatoMoneda(recibo?.valor)} completo y el saldo del cliente vuelve a subir.${efectivo ? ' El efectivo sale de la caja abierta.' : ''} El recibo queda en el historial como anulado.`}
        textoConfirmar="Sí, anular recibo"
        onClose={() => setAnulando((a) => ({ ...a, abierto: false }))}
        onAnular={confirmarAnulacion}
      />
    </>
  );
}

export default ReciboDetalleModal;
