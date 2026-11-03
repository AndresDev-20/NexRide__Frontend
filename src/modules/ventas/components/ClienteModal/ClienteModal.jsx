import { useForm } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import { crearCliente, actualizarCliente, TIPOS_DOCUMENTO } from '../../services/clientes.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { REGLA_EMAIL } from '../../../../utils/validaciones';
import './ClienteModal.css';

const CAMPOS = ['tipoDocumento', 'documento', 'nombre', 'telefono', 'email', 'direccion'];

/**
 * Crear o editar un cliente. Sin `cliente` → crear. Se usa en la página de clientes y en el
 * punto de venta (registro rápido: `documentoInicial` llena el documento que se buscó).
 * El padre le cambia la `key` en cada apertura.
 */
function ClienteModal({ abierto, cliente, documentoInicial = '', onClose, onGuardado }) {
  const toast = useToast();
  const editando = Boolean(cliente);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      tipoDocumento: cliente?.tipoDocumento ?? 'CC',
      documento: cliente?.documento ?? documentoInicial,
      nombre: cliente?.nombre ?? '',
      telefono: cliente?.telefono ?? '',
      email: cliente?.email ?? '',
      direccion: cliente?.direccion ?? ''
    }
  });

  const guardar = async (valores) => {
    try {
      const guardado = editando ? await actualizarCliente(cliente.id, valores) : await crearCliente(valores);
      toast.exito(editando ? 'Cliente actualizado' : `Cliente ${guardado.nombre} creado`);
      onGuardado(guardado);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, CAMPOS)) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={editando ? 'Editar cliente' : 'Nuevo cliente'}
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="cliente-form" cargando={isSubmitting}>{editando ? 'Guardar' : 'Crear cliente'}</Button>
        </>
      )}
    >
      {/* stopPropagation: este modal puede abrirse dentro de otro formulario (punto de venta) */}
      <form id="cliente-form" className="cliente-form" onSubmit={(e) => { e.stopPropagation(); handleSubmit(guardar)(e); }} noValidate>
        <Select etiqueta="Tipo de documento" opciones={TIPOS_DOCUMENTO} {...register('tipoDocumento')} />
        <Input
          etiqueta="Documento"
          requerido
          autoFocus={!documentoInicial}
          inputMode="numeric"
          placeholder="1020304050"
          error={errors.documento?.message}
          {...register('documento', {
            required: 'El documento es obligatorio',
            pattern: { value: /^[0-9A-Za-z.-]{4,20}$/, message: 'De 4 a 20 números o letras' }
          })}
        />
        <Input
          etiqueta="Nombre completo"
          requerido
          autoFocus={Boolean(documentoInicial)}
          placeholder="Juan Pérez"
          className="cliente-form__ancho"
          error={errors.nombre?.message}
          {...register('nombre', { required: 'El nombre es obligatorio', maxLength: { value: 150, message: 'Máximo 150 caracteres' } })}
        />
        <Input etiqueta="Teléfono" type="tel" inputMode="tel" placeholder="300 123 4567" error={errors.telefono?.message} {...register('telefono', { maxLength: { value: 30, message: 'Máximo 30 caracteres' } })} />
        <Input
          etiqueta="Correo"
          type="email"
          placeholder="Para enviarle el comprobante"
          error={errors.email?.message}
          {...register('email', { pattern: REGLA_EMAIL.pattern })}
        />
        <Input etiqueta="Dirección" className="cliente-form__ancho" error={errors.direccion?.message} {...register('direccion', { maxLength: { value: 200, message: 'Máximo 200 caracteres' } })} />
      </form>
    </Modal>
  );
}

export default ClienteModal;
