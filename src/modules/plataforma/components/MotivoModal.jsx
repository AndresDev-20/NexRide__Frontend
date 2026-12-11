import { useForm, useWatch } from 'react-hook-form';
import Modal from '../../../components/Modal/Modal';
import Button from '../../../components/Button/Button';
import Textarea from '../../../components/Textarea/Textarea';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import { useToast } from '../../../hooks/useToast';
import { aplicarErroresApi } from '../../../utils/erroresFormulario';
import './MotivoModal.css';

const DURACIONES = [
  { valor: '30', etiqueta: '30 min' },
  { valor: '60', etiqueta: '1 hora' },
  { valor: '120', etiqueta: '2 horas' }
];

/**
 * Pide el motivo antes de una acción delicada del panel:
 * - tipo 'suspender': suspender un almacén (onConfirmar({ motivo })).
 * - tipo 'soporte': entrar en modo soporte, con el tiempo (onConfirmar({ motivo, minutos })).
 * El motivo queda en la auditoría del almacén.
 */
function MotivoModal({ abierto, tipo = 'soporte', empresa, onClose, onConfirmar }) {
  const toast = useToast();
  const esSoporte = tipo === 'soporte';
  const { register, handleSubmit, setError, setValue, control, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { motivo: '', minutos: '60' }
  });
  const minutos = useWatch({ control, name: 'minutos' });

  const enviar = async (valores) => {
    try {
      await onConfirmar(esSoporte ? { motivo: valores.motivo, minutos: Number(valores.minutos) } : { motivo: valores.motivo });
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['motivo', 'minutos'])) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={esSoporte ? `Entrar a ${empresa?.nombre ?? 'el almacén'}` : `¿Suspender ${empresa?.nombre ?? 'el almacén'}?`}
      descripcion={esSoporte
        ? 'Verás el almacén como su administrador. Todo lo que hagas queda en su auditoría como soporte de Nexoon.'
        : 'Nadie del almacén podrá entrar y se cerrarán sus sesiones. Sus datos no se borran: puedes reactivarlo cuando quieras.'}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button
            type="submit"
            form="motivo-form"
            variante={esSoporte ? 'primary' : 'danger'}
            icono={esSoporte ? 'shield' : 'lock'}
            cargando={isSubmitting}
          >
            {esSoporte ? 'Entrar en modo soporte' : 'Sí, suspender'}
          </Button>
        </>
      )}
    >
      <form id="motivo-form" className="motivo-form" onSubmit={handleSubmit(enviar)} noValidate>
        <Textarea
          etiqueta="Motivo"
          requerido
          autoFocus
          filas={3}
          ayuda={esSoporte ? 'Por ejemplo: "El cliente no ve el cierre de caja de ayer"' : 'Por ejemplo: "No pagó la mensualidad de diciembre"'}
          error={errors.motivo?.message}
          {...register('motivo', {
            required: 'Escribe el motivo',
            validate: (v) => v.trim().length >= 5 || 'Escribe un motivo de al menos 5 letras'
          })}
        />
        {esSoporte && (
          <SegmentedControl
            etiqueta="¿Cuánto tiempo?"
            opciones={DURACIONES}
            valor={minutos}
            onCambiar={(valor) => setValue('minutos', valor)}
          />
        )}
      </form>
    </Modal>
  );
}

export default MotivoModal;
