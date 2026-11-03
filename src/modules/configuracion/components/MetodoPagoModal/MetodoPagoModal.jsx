import { Controller, useForm } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Switch from '../../../../components/Switch/Switch';
import { crearMetodoPago, actualizarMetodoPago } from '../../services/metodosPago.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';

/**
 * Crear o editar un método de pago. Sin `metodo` → crear.
 * Los métodos nuevos nunca cuentan en la caja física (solo el efectivo lo hace).
 * Para que el formulario arranque limpio, el padre cambia la `key` en cada apertura.
 */
function MetodoPagoModal({ abierto, metodo, onClose, onGuardado }) {
  const toast = useToast();
  const editando = Boolean(metodo);
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { nombre: metodo?.nombre ?? '', requiereReferencia: metodo?.requiereReferencia ?? true }
  });

  const guardar = async (valores) => {
    try {
      const guardado = editando
        ? await actualizarMetodoPago(metodo.id, valores)
        : await crearMetodoPago(valores);
      toast.exito(editando ? 'Método de pago actualizado' : `${guardado.nombre} agregado`);
      onGuardado(guardado);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['nombre'])) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={editando ? 'Editar método de pago' : 'Nuevo método de pago'}
      descripcion={editando ? undefined : 'Por ejemplo: QR Bancolombia, Addi, Sistecrédito'}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="metodo-pago-form" cargando={isSubmitting}>{editando ? 'Guardar' : 'Agregar'}</Button>
        </>
      )}
    >
      <form id="metodo-pago-form" className="metodo-pago-form" onSubmit={handleSubmit(guardar)} noValidate>
        <Input
          etiqueta="Nombre"
          requerido
          autoFocus
          error={errors.nombre?.message}
          {...register('nombre', {
            required: 'El nombre es obligatorio',
            maxLength: { value: 60, message: 'Máximo 60 caracteres' }
          })}
        />
        <Controller
          name="requiereReferencia"
          control={control}
          render={({ field }) => (
            <Switch
              etiqueta="Pedir número de referencia"
              descripcion="En el punto de venta se pedirá el número de la transacción"
              checked={field.value}
              onChange={(e) => field.onChange(e.target.checked)}
            />
          )}
        />
      </form>
    </Modal>
  );
}

export default MetodoPagoModal;
