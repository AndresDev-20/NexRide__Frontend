import { useForm } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import { crearMarca, actualizarMarca } from '../../services/catalogos.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';

/**
 * Crear o editar una marca. Sin `marca` → crear.
 * Se usa en la página de marcas y en el formulario de producto ("+ crear marca").
 * El padre le cambia la `key` en cada apertura para que arranque limpio.
 */
function MarcaModal({ abierto, marca, nombreInicial = '', onClose, onGuardada }) {
  const toast = useToast();
  const editando = Boolean(marca);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { nombre: marca?.nombre ?? nombreInicial }
  });

  const guardar = async ({ nombre }) => {
    try {
      const guardada = editando ? await actualizarMarca(marca.id, { nombre }) : await crearMarca({ nombre });
      toast.exito(editando ? 'Marca actualizada' : `Marca ${guardada.nombre} creada`);
      onGuardada(guardada);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['nombre'])) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={editando ? 'Editar marca' : 'Nueva marca'}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="marca-form" cargando={isSubmitting}>{editando ? 'Guardar' : 'Crear marca'}</Button>
        </>
      )}
    >
      {/* stopPropagation: este modal puede abrirse dentro del formulario de producto */}
      <form id="marca-form" onSubmit={(e) => { e.stopPropagation(); handleSubmit(guardar)(e); }} noValidate>
        <Input
          etiqueta="Nombre"
          requerido
          autoFocus
          placeholder="Ej: NGK, Vesrah, Honda original"
          error={errors.nombre?.message}
          {...register('nombre', {
            required: 'El nombre es obligatorio',
            maxLength: { value: 80, message: 'Máximo 80 caracteres' }
          })}
        />
      </form>
    </Modal>
  );
}

export default MarcaModal;
