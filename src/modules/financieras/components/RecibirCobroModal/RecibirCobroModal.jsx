import { Controller, useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import { recibirCobro } from '../../services/financieras.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { hoyBogota } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import './RecibirCobroModal.css';

/**
 * Registrar que la financiera pagó una venta. Por defecto lo recibido es todo lo financiado;
 * si la financiera descontó su comisión, se escribe lo que llegó y se ve la diferencia.
 * El padre le cambia la `key` en cada apertura.
 */
function RecibirCobroModal({ abierto, cobro, onClose, onGuardado }) {
  const toast = useToast();
  const { control, register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { valorRecibido: cobro?.valorFinanciado ?? null, fecha: hoyBogota(), referencia: '' }
  });
  const recibido = Number(useWatch({ control, name: 'valorRecibido' })) || 0;
  const financiado = cobro?.valorFinanciado ?? 0;
  const diferencia = financiado - recibido;

  const guardar = async (valores) => {
    try {
      const actualizado = await recibirCobro(cobro.id, {
        valorRecibido: Number(valores.valorRecibido),
        fecha: valores.fecha,
        referencia: valores.referencia?.trim() || null
      });
      toast.exito(`Pago de ${actualizado.financiera.nombre} registrado`);
      onGuardado(actualizado);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['valorRecibido', 'fecha', 'referencia'])) toast.error(error.message);
    }
  };

  if (!cobro) return null;

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo="Registrar pago de la financiera"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="recibir-cobro-form" icono="check" cargando={isSubmitting}>Registrar pago</Button>
        </>
      )}
    >
      <form id="recibir-cobro-form" className="recibir-cobro" onSubmit={(e) => { e.stopPropagation(); handleSubmit(guardar)(e); }} noValidate>
        <dl className="recibir-cobro__resumen">
          <div><dt>Financiera</dt><dd>{cobro.financiera.nombre}</dd></div>
          <div><dt>Venta</dt><dd>{cobro.venta.numero}</dd></div>
          <div><dt>Cliente</dt><dd>{cobro.venta.cliente?.nombre}</dd></div>
          <div className="recibir-cobro__financiado"><dt>Financiado</dt><dd className="tabular">{formatoMoneda(financiado)}</dd></div>
        </dl>

        <Controller
          name="valorRecibido"
          control={control}
          rules={{
            required: 'Escribe lo que llegó',
            validate: (v) => {
              if (!(Number(v) > 0)) return 'Debe ser mayor a 0';
              return Number(v) <= financiado || `No puede pasar de ${formatoMoneda(financiado)}`;
            }
          }}
          render={({ field, fieldState }) => (
            <MoneyInput etiqueta="Valor recibido" requerido tamano="lg" data-autofocus ayuda="Si la financiera descontó su comisión, escribe lo que realmente llegó" error={fieldState.error?.message} {...field} />
          )}
        />

        {recibido > 0 && diferencia !== 0 && (
          <p className={cx('recibir-cobro__diferencia', diferencia < 0 && 'recibir-cobro__diferencia--error')} aria-live="polite">
            {diferencia > 0
              ? <>La financiera descontó <strong className="tabular">{formatoMoneda(diferencia)}</strong> ({((diferencia / financiado) * 100).toFixed(1).replace('.', ',')} %)</>
              : 'Es más de lo financiado'}
          </p>
        )}

        <div className="recibir-cobro__fila">
          <Input
            etiqueta="Fecha en que llegó"
            type="date"
            max={hoyBogota()}
            error={errors.fecha?.message}
            {...register('fecha', {
              required: 'Escoge la fecha',
              validate: (v) => v <= hoyBogota() || 'No puede ser una fecha futura'
            })}
          />
          <Input etiqueta="Referencia" placeholder="Número de la transferencia" error={errors.referencia?.message} {...register('referencia', { maxLength: { value: 60, message: 'Máximo 60 caracteres' } })} />
        </div>
      </form>
    </Modal>
  );
}

export default RecibirCobroModal;
