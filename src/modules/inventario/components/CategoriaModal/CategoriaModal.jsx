import { useForm } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import Textarea from '../../../../components/Textarea/Textarea';
import { crearCategoria, actualizarCategoria } from '../../services/catalogos.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import './CategoriaModal.css';

/**
 * Crear o editar una categoría. Si se escoge una categoría principal, queda como subcategoría.
 * `principales`: categorías sin padre (para el select). Una categoría con subcategorías no puede
 * volverse subcategoría (`tieneSubcategorias` deshabilita el select).
 */
function CategoriaModal({ abierto, categoria, padreInicial, principales, onClose, onGuardada }) {
  const toast = useToast();
  const editando = Boolean(categoria);
  const tieneSubcategorias = Boolean(categoria?.subcategorias?.length);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      nombre: categoria?.nombre ?? '',
      padreId: String(categoria?.padreId ?? padreInicial ?? ''),
      descripcion: categoria?.descripcion ?? ''
    }
  });

  const guardar = async ({ nombre, padreId, descripcion }) => {
    const datos = { nombre, padreId: padreId ? Number(padreId) : null, descripcion: descripcion || null };
    try {
      const guardada = editando ? await actualizarCategoria(categoria.id, datos) : await crearCategoria(datos);
      toast.exito(editando ? 'Categoría actualizada' : `Categoría ${guardada.nombre} creada`);
      onGuardada(guardada);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['nombre', 'padreId', 'descripcion'])) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={editando ? 'Editar categoría' : 'Nueva categoría'}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="categoria-form" cargando={isSubmitting}>{editando ? 'Guardar' : 'Crear'}</Button>
        </>
      )}
    >
      <form id="categoria-form" className="categoria-form" onSubmit={handleSubmit(guardar)} noValidate>
        <Input
          etiqueta="Nombre"
          requerido
          autoFocus
          error={errors.nombre?.message}
          {...register('nombre', { required: 'El nombre es obligatorio', maxLength: { value: 80, message: 'Máximo 80 caracteres' } })}
        />
        <Select
          etiqueta="Pertenece a"
          disabled={tieneSubcategorias}
          ayuda={tieneSubcategorias ? 'Tiene subcategorías: solo puede ser categoría principal' : 'Déjalo vacío para que sea una categoría principal'}
          error={errors.padreId?.message}
          opciones={[
            { valor: '', etiqueta: '— Categoría principal —' },
            ...principales.filter((p) => p.id !== categoria?.id).map((p) => ({ valor: String(p.id), etiqueta: p.nombre }))
          ]}
          {...register('padreId')}
        />
        <Textarea
          etiqueta="Descripción"
          filas={2}
          error={errors.descripcion?.message}
          {...register('descripcion', { maxLength: { value: 255, message: 'Máximo 255 caracteres' } })}
        />
      </form>
    </Modal>
  );
}

export default CategoriaModal;
