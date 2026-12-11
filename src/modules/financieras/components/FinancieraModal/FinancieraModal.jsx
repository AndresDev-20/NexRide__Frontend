import { useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Textarea from '../../../../components/Textarea/Textarea';
import Icon from '../../../../components/Icon/Icon';
import { crearFinanciera, actualizarFinanciera } from '../../services/financieras.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { REGLA_EMAIL } from '../../../../utils/validaciones';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import './FinancieraModal.css';

const CAMPOS = ['nombre', 'nit', 'contacto', 'telefono', 'email', 'recargoPorcentaje', 'notas'];
const EJEMPLO = 10000;

/**
 * Crear o editar una financiera. Sin `financiera` → crear.
 * Muestra en vivo cómo queda un producto de $ 10.000 con el recargo.
 * El padre le cambia la `key` en cada apertura para que arranque limpio.
 */
function FinancieraModal({ abierto, financiera, onClose, onGuardado }) {
  const toast = useToast();
  const editando = Boolean(financiera);
  const { register, handleSubmit, setError, control, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      nombre: financiera?.nombre ?? '',
      nit: financiera?.nit ?? '',
      contacto: financiera?.contacto ?? '',
      telefono: financiera?.telefono ?? '',
      email: financiera?.email ?? '',
      recargoPorcentaje: financiera?.recargoPorcentaje ?? 10,
      notas: financiera?.notas ?? ''
    }
  });
  const recargo = Number(useWatch({ control, name: 'recargoPorcentaje' })) || 0;
  const recargoValido = recargo >= 0 && recargo <= 100;

  const guardar = async (valores) => {
    const datos = { ...valores, recargoPorcentaje: Number(valores.recargoPorcentaje) || 0 };
    try {
      const guardada = editando ? await actualizarFinanciera(financiera.id, datos) : await crearFinanciera(datos);
      toast.exito(editando ? 'Financiera actualizada' : `Financiera ${guardada.nombre} creada`);
      onGuardado(guardada);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, CAMPOS)) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={editando ? 'Editar financiera' : 'Nueva financiera'}
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="financiera-form" cargando={isSubmitting}>{editando ? 'Guardar' : 'Crear financiera'}</Button>
        </>
      )}
    >
      <form id="financiera-form" className="financiera-form" onSubmit={(e) => { e.stopPropagation(); handleSubmit(guardar)(e); }} noValidate>
        <Input
          etiqueta="Nombre"
          requerido
          data-autofocus
          placeholder="Addi, Sistecrédito, Brilla…"
          error={errors.nombre?.message}
          {...register('nombre', {
            required: 'El nombre es obligatorio',
            maxLength: { value: 100, message: 'Máximo 100 caracteres' }
          })}
        />
        <Input
          etiqueta="Recargo"
          requerido
          type="number"
          inputMode="decimal"
          min={0}
          max={100}
          step="0.01"
          sufijo="%"
          ayuda="Se suma al precio cuando el cliente compra por esta financiera"
          error={errors.recargoPorcentaje?.message}
          {...register('recargoPorcentaje', {
            required: 'Escribe el recargo (puede ser 0)',
            min: { value: 0, message: 'Mínimo 0 %' },
            max: { value: 100, message: 'Máximo 100 %' }
          })}
        />

        {recargoValido && (
          <p className="financiera-form__ejemplo financiera-form__ancho" aria-live="polite">
            <Icon nombre="info" tamano={16} />
            <span>
              Un producto de <strong>{formatoMoneda(EJEMPLO)}</strong> queda en{' '}
              <strong>{formatoMoneda(EJEMPLO + Math.round((EJEMPLO * recargo) / 100))}</strong> por esta financiera.
              La ganancia sigue siendo la misma: el recargo es para la financiera.
            </span>
          </p>
        )}

        <Input etiqueta="NIT" placeholder="901234567-8" error={errors.nit?.message} {...register('nit', { maxLength: { value: 30, message: 'Máximo 30 caracteres' } })} />
        <Input etiqueta="Asesor o contacto" placeholder="Laura Gómez" error={errors.contacto?.message} {...register('contacto', { maxLength: { value: 100, message: 'Máximo 100 caracteres' } })} />
        <Input etiqueta="Teléfono" type="tel" inputMode="tel" placeholder="300 123 4567" error={errors.telefono?.message} {...register('telefono', { maxLength: { value: 30, message: 'Máximo 30 caracteres' } })} />
        <Input etiqueta="Correo" type="email" placeholder="comercios@financiera.com" error={errors.email?.message} {...register('email', { pattern: REGLA_EMAIL.pattern })} />
        <Textarea etiqueta="Notas" filas={2} className="financiera-form__ancho" placeholder="Cada cuánto paga, a qué cuenta consigna…" error={errors.notas?.message} {...register('notas', { maxLength: { value: 500, message: 'Máximo 500 caracteres' } })} />
      </form>
    </Modal>
  );
}

export default FinancieraModal;
