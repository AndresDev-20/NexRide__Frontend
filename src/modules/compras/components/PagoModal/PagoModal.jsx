import { Controller, useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import { registrarPago } from '../../services/cuentasPagar.service';
import { useMetodosPago } from '../../hooks/useMetodosPago';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { hoyBogota } from '../../../../utils/fechas';
import './PagoModal.css';

/**
 * Registrar un pago a una cuenta por pagar.
 * El valor arranca con el saldo completo y no deja pasarlo. Si el método de pago exige
 * referencia (transferencia, Nequi…), la pide. El padre le cambia la `key` en cada apertura.
 * `cuenta` debe traer id, saldo, proveedor y compra.
 */
function PagoModal({ abierto, cuenta, onClose, onPagado }) {
  const toast = useToast();
  const metodos = useMetodosPago();
  const hoy = hoyBogota();
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { valor: cuenta?.saldo ?? null, metodoPagoId: '', referencia: '', fecha: hoy, notas: '' }
  });
  const [valor, metodoPagoId] = useWatch({ control, name: ['valor', 'metodoPagoId'] });
  const metodo = metodos.find((m) => String(m.id) === String(metodoPagoId));

  if (!cuenta) return null;
  const saldoDespues = Math.max(0, cuenta.saldo - (Number(valor) || 0));

  const guardar = async (valores) => {
    try {
      const { cuenta: actualizada, mensaje } = await registrarPago(cuenta.id, {
        valor: valores.valor,
        metodoPagoId: Number(valores.metodoPagoId),
        referencia: valores.referencia || null,
        fecha: valores.fecha,
        notas: valores.notas || null
      });
      toast.exito(`${formatoMoneda(valores.valor)} a ${cuenta.proveedor?.nombre ?? 'el proveedor'}`, { titulo: mensaje });
      onPagado(actualizada);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['valor', 'metodoPagoId', 'referencia', 'fecha'])) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo="Registrar pago"
      descripcion={`${cuenta.proveedor?.nombre ?? ''} · Compra ${cuenta.compra?.numero ?? ''}`}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="pago-form" icono="check" cargando={isSubmitting}>Registrar pago</Button>
        </>
      )}
    >
      <form id="pago-form" className="pago-modal" onSubmit={handleSubmit(guardar)} noValidate>
        <div className="pago-modal__saldo">
          <span>Saldo pendiente</span>
          <strong className="tabular">{formatoMoneda(cuenta.saldo)}</strong>
        </div>

        <Controller
          name="valor"
          control={control}
          rules={{
            validate: (v) => {
              if (!v || v <= 0) return 'Escribe el valor del pago';
              if (v > cuenta.saldo) return `No puede ser mayor al saldo (${formatoMoneda(cuenta.saldo)})`;
              return true;
            }
          }}
          render={({ field, fieldState }) => (
            <MoneyInput etiqueta="Valor" requerido tamano="lg" autoFocus error={fieldState.error?.message} {...field} />
          )}
        />

        <Select
          etiqueta="Método de pago"
          requerido
          placeholder="Escoge el método"
          opciones={metodos.map((m) => ({ valor: String(m.id), etiqueta: m.nombre }))}
          error={errors.metodoPagoId?.message}
          {...register('metodoPagoId', { required: 'Escoge el método de pago' })}
        />

        {metodo?.requiereReferencia && (
          <Input
            etiqueta="Referencia"
            requerido
            placeholder="Número de la transacción"
            error={errors.referencia?.message}
            {...register('referencia', {
              validate: (v) => !metodo?.requiereReferencia || v.trim() !== '' || `${metodo.nombre} necesita el número de referencia`,
              maxLength: { value: 60, message: 'Máximo 60 caracteres' }
            })}
          />
        )}

        <Input
          etiqueta="Fecha"
          type="date"
          max={hoy}
          error={errors.fecha?.message}
          {...register('fecha', { required: 'Escoge la fecha', validate: (v) => v <= hoy || 'La fecha no puede ser futura' })}
        />
        <Input etiqueta="Notas" placeholder="Opcional" error={errors.notas?.message} {...register('notas', { maxLength: { value: 255, message: 'Máximo 255 caracteres' } })} />

        <p className="pago-modal__despues" aria-live="polite">
          Después de este pago queda debiendo <strong className="tabular">{formatoMoneda(saldoDespues)}</strong>
          {saldoDespues === 0 && <span className="pago-modal__pagada"> · la cuenta queda pagada</span>}
        </p>
      </form>
    </Modal>
  );
}

export default PagoModal;
