import { Controller, useForm } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import { registrarMovimientoCaja } from '../../services/caja.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import './MovimientoCajaModal.css';

const CONCEPTOS = {
  ingreso: ['Base adicional', 'Devolución de cambio', 'Préstamo del dueño'],
  egreso: ['Pago de domicilio', 'Retiro para consignar', 'Compra menor', 'Pago a proveedor']
};

/**
 * Ingreso o retiro manual de efectivo del turno abierto. Un retiro no puede pasar del efectivo
 * que hay (`disponible`). El padre le cambia la `key` en cada apertura.
 */
function MovimientoCajaModal({ abierto, tipo, turnoId, disponible, onClose, onGuardado }) {
  const toast = useToast();
  const esRetiro = tipo === 'egreso';
  const { register, control, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { monto: null, concepto: '' }
  });

  const guardar = async ({ monto, concepto }) => {
    try {
      await registrarMovimientoCaja(turnoId, { tipo, monto, concepto });
      toast.exito(`${formatoMoneda(monto)} · ${concepto}`, { titulo: esRetiro ? 'Retiro registrado' : 'Ingreso registrado' });
      onGuardado();
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['monto', 'concepto'])) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={esRetiro ? 'Retirar efectivo' : 'Ingresar efectivo'}
      descripcion={esRetiro ? `En la caja hay ${formatoMoneda(disponible)}` : 'Dinero que entra a la caja y no es una venta'}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="movimiento-caja-form" variante={esRetiro ? 'danger' : 'success'} cargando={isSubmitting}>
            {esRetiro ? 'Registrar retiro' : 'Registrar ingreso'}
          </Button>
        </>
      )}
    >
      <form id="movimiento-caja-form" className="movimiento-caja" onSubmit={handleSubmit(guardar)} noValidate>
        <Controller
          name="monto"
          control={control}
          rules={{
            validate: (v) => {
              if (!v || v <= 0) return 'Escribe el monto';
              if (esRetiro && v > disponible) return `En la caja solo hay ${formatoMoneda(disponible)}`;
              return true;
            }
          }}
          render={({ field, fieldState }) => <MoneyInput etiqueta="Monto" requerido tamano="lg" autoFocus error={fieldState.error?.message} {...field} />}
        />
        <div className="movimiento-caja__concepto">
          <Input
            etiqueta="Concepto"
            requerido
            placeholder={esRetiro ? '¿Para qué sale el dinero?' : '¿De dónde viene el dinero?'}
            error={errors.concepto?.message}
            {...register('concepto', {
              validate: (v) => v.trim().length >= 3 || 'Escribe el concepto (mínimo 3 caracteres)',
              maxLength: { value: 255, message: 'Máximo 255 caracteres' }
            })}
          />
          <div className="movimiento-caja__chips">
            {CONCEPTOS[tipo].map((concepto) => (
              <button key={concepto} type="button" className="movimiento-caja__chip" onClick={() => setValue('concepto', concepto, { shouldValidate: true })}>
                {concepto}
              </button>
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default MovimientoCajaModal;
