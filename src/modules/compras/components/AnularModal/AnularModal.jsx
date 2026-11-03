import { useForm } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Textarea from '../../../../components/Textarea/Textarea';
import Icon from '../../../../components/Icon/Icon';
import './AnularModal.css';

/**
 * Pide el motivo antes de anular algo (una compra o un pago). Es una acción que no se deshace.
 * `onAnular(motivo)` debe devolver una promesa; si falla, el modal sigue abierto y el padre
 * muestra el error. El padre le cambia la `key` en cada apertura.
 */
function AnularModal({ abierto, titulo, advertencia, textoConfirmar = 'Sí, anular', onClose, onAnular }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { motivo: '' } });

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={titulo}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button variante="danger" type="submit" form="anular-form" cargando={isSubmitting}>{textoConfirmar}</Button>
        </>
      )}
    >
      <form id="anular-form" className="anular-modal" onSubmit={handleSubmit(({ motivo }) => onAnular(motivo.trim()))} noValidate>
        <p className="anular-modal__aviso">
          <Icon nombre="alert-triangle" tamano={20} />
          <span>{advertencia}</span>
        </p>
        <Textarea
          etiqueta="Motivo"
          requerido
          autoFocus
          filas={3}
          placeholder="¿Por qué se anula?"
          error={errors.motivo?.message}
          {...register('motivo', {
            validate: (v) => v.trim().length >= 5 || 'Escribe el motivo (mínimo 5 caracteres)',
            maxLength: { value: 255, message: 'Máximo 255 caracteres' }
          })}
        />
      </form>
    </Modal>
  );
}

export default AnularModal;
