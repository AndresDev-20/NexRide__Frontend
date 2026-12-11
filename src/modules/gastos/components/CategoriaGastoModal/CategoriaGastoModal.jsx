import { useForm } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import { crearCategoriaGasto, actualizarCategoriaGasto } from '../../services/gastos.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import './CategoriaGastoModal.css';

/**
 * Crear o editar una categoría de gastos (nombre único y descripción opcional).
 * El padre le cambia la `key` en cada apertura. `onGuardado(categoria, mensaje)`.
 */
function CategoriaGastoModal({ abierto, categoria, onClose, onGuardado }) {
  const toast = useToast();
  const editando = Boolean(categoria);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { nombre: categoria?.nombre ?? '', descripcion: categoria?.descripcion ?? '' }
  });

  const guardar = async ({ nombre, descripcion }) => {
    try {
      const datos = { nombre: nombre.trim(), descripcion: descripcion.trim() || null };
      const { categoria: guardada, mensaje } = editando
        ? await actualizarCategoriaGasto(categoria.id, datos)
        : await crearCategoriaGasto(datos);
      onGuardado(guardada, mensaje);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['nombre', 'descripcion'])) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={editando ? 'Editar categoría' : 'Nueva categoría de gastos'}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="categoria-gasto-form" icono="check" cargando={isSubmitting}>{editando ? 'Guardar' : 'Crear'}</Button>
        </>
      )}
    >
      <form id="categoria-gasto-form" className="categoria-gasto-modal" onSubmit={handleSubmit(guardar)} noValidate>
        <Input
          etiqueta="Nombre"
          requerido
          autoFocus
          placeholder="Ej.: Seguros"
          error={errors.nombre?.message}
          {...register('nombre', {
            validate: (v) => v.trim() !== '' || 'Escribe el nombre',
            maxLength: { value: 80, message: 'Máximo 80 caracteres' }
          })}
        />
        <Input
          etiqueta="Descripción"
          placeholder="Opcional"
          error={errors.descripcion?.message}
          {...register('descripcion', { maxLength: { value: 255, message: 'Máximo 255 caracteres' } })}
        />
      </form>
    </Modal>
  );
}

export default CategoriaGastoModal;
