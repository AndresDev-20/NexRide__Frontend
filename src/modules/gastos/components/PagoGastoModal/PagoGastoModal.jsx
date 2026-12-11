import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import CamposPagoGasto from '../CamposPagoGasto/CamposPagoGasto';
import { pagarGasto } from '../../services/gastos.service';
import { useMetodosPago } from '../../../compras/hooks/useMetodosPago';
import { useEstadoCaja } from '../../hooks/useEstadoCaja';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFecha, hoyBogota } from '../../../../utils/fechas';
import { datosPago, pagoInicial } from '../../utils/pago';
import './PagoGastoModal.css';

/**
 * Marcar un gasto como pagado: método, referencia, si sale de la caja y la fecha.
 * `gasto` debe traer id, descripcion, monto, fechaVencimiento y categoria.
 * El padre le cambia la `key` en cada apertura. `onPagado(gasto, mensaje)`.
 */
function PagoGastoModal({ abierto, gasto, onClose, onPagado }) {
  const toast = useToast();
  const metodos = useMetodosPago();
  const caja = useEstadoCaja(abierto);
  const hoy = hoyBogota();
  const { register, control, handleSubmit, setValue, setError, getValues, formState: { errors, isSubmitting } } = useForm({
    defaultValues: pagoInicial([], hoy)
  });
  const metodoPagoId = useWatch({ control, name: 'metodoPagoId' });

  // Cuando llegan los métodos, se escoge efectivo por defecto
  useEffect(() => {
    if (!getValues('metodoPagoId') && metodos.length) setValue('metodoPagoId', pagoInicial(metodos, hoy).metodoPagoId || String(metodos[0].id));
  }, [metodos, metodoPagoId, getValues, setValue, hoy]);

  if (!gasto) return null;

  const guardar = async (valores) => {
    const pago = datosPago(valores, metodos, caja);
    if (pago.desdeCaja && caja.efectivo !== null && gasto.monto > caja.efectivo) {
      setError('desdeCaja', { message: 'No hay tanto efectivo en la caja' });
      return;
    }
    try {
      const { gasto: pagado, mensaje } = await pagarGasto(gasto.id, pago);
      onPagado(pagado, mensaje);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['metodoPagoId', 'referencia', 'fechaPago', 'desdeCaja'])) toast.error(error.message, { titulo: 'No se registró el pago' });
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo="Pagar gasto"
      descripcion={`${gasto.descripcion} · ${gasto.categoria?.nombre ?? ''}`}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="pago-gasto-form" icono="check" cargando={isSubmitting}>Registrar pago</Button>
        </>
      )}
    >
      <form id="pago-gasto-form" className="pago-gasto" onSubmit={handleSubmit(guardar)} noValidate>
        <div className="pago-gasto__monto">
          <span>
            Valor a pagar
            <small>Vence {formatearFecha(gasto.fechaVencimiento)}</small>
          </span>
          <strong className="tabular">{formatoMoneda(gasto.monto)}</strong>
        </div>
        <CamposPagoGasto register={register} control={control} setValue={setValue} errors={errors} metodos={metodos} caja={caja} monto={gasto.monto} />
      </form>
    </Modal>
  );
}

export default PagoGastoModal;
