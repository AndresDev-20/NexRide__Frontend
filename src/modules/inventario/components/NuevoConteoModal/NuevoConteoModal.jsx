import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Textarea from '../../../../components/Textarea/Textarea';
import SelectCategoria from '../SelectCategoria/SelectCategoria';
import { listarCategorias } from '../../services/catalogos.service';
import { crearConteo } from '../../services/conteos.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import './NuevoConteoModal.css';

/**
 * Abre un conteo de inventario. La categoría y la ubicación son opcionales: sirven para contar
 * por partes (por ejemplo "Estante A" o solo "Frenos"). Vacías = todo el inventario.
 */
function NuevoConteoModal({ abierto, onClose, onCreado }) {
  const toast = useToast();
  const [categorias, setCategorias] = useState([]);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { nombre: '', categoriaId: '', ubicacion: '', observaciones: '' }
  });

  useEffect(() => {
    if (!abierto) return;
    listarCategorias({ arbol: true }).then(setCategorias).catch(() => setCategorias([]));
  }, [abierto]);

  const guardar = async ({ nombre, categoriaId, ubicacion, observaciones }) => {
    try {
      const conteo = await crearConteo({
        nombre,
        categoriaId: categoriaId ? Number(categoriaId) : null,
        ubicacion: ubicacion || null,
        observaciones: observaciones || null
      });
      toast.exito(`Conteo ${conteo.numero} abierto`);
      onCreado(conteo);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['nombre', 'categoriaId', 'ubicacion', 'observaciones'])) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo="Nuevo conteo"
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="nuevo-conteo-form" icono="clipboard-check" cargando={isSubmitting}>Abrir conteo</Button>
        </>
      )}
    >
      <form id="nuevo-conteo-form" className="nuevo-conteo" onSubmit={handleSubmit(guardar)} noValidate>
        <Input
          etiqueta="Nombre"
          requerido
          autoFocus
          placeholder="Ej: Carga inicial, Estante A, Fin de mes"
          error={errors.nombre?.message}
          {...register('nombre', { required: 'Ponle un nombre al conteo', maxLength: { value: 100, message: 'Máximo 100 caracteres' } })}
        />
        <p className="nuevo-conteo__ayuda">¿Qué se va a contar? Déjalo vacío para contar todo el inventario.</p>
        <SelectCategoria
          etiqueta="Categoría"
          arbol={categorias}
          placeholder="Todas las categorías"
          error={errors.categoriaId?.message}
          {...register('categoriaId')}
        />
        <Input
          etiqueta="Ubicación"
          placeholder="Ej: Estante A"
          ayuda="Incluye las ubicaciones que empiezan así (Estante A1, Estante A2…)"
          error={errors.ubicacion?.message}
          {...register('ubicacion', { maxLength: { value: 60, message: 'Máximo 60 caracteres' } })}
        />
        <Textarea
          etiqueta="Nota"
          filas={2}
          error={errors.observaciones?.message}
          {...register('observaciones', { maxLength: { value: 500, message: 'Máximo 500 caracteres' } })}
        />
      </form>
    </Modal>
  );
}

export default NuevoConteoModal;
