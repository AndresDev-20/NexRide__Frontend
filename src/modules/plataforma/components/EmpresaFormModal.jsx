import { useForm } from 'react-hook-form';
import Modal from '../../../components/Modal/Modal';
import Button from '../../../components/Button/Button';
import Input from '../../../components/Input/Input';
import Select from '../../../components/Select/Select';
import { crearEmpresa, editarEmpresa } from '../services/plataforma.service';
import { useToast } from '../../../hooks/useToast';
import { aplicarErroresApi } from '../../../utils/erroresFormulario';
import { REGLA_EMAIL } from '../../../utils/validaciones';
import './EmpresaFormModal.css';

const CAMPOS = ['nombre', 'nit', 'razonSocial', 'planCodigo', 'admin.nombre', 'admin.usuario', 'admin.email'];

/**
 * Crear un almacén (con su primer administrador) o corregir sus datos.
 * - Crear: al guardar llama a onCreado({ empresa, admin }) para mostrar la contraseña temporal.
 * - Editar (`empresa`): solo nombre, NIT y razón social. onGuardado(empresaActualizada).
 */
function EmpresaFormModal({ abierto, empresa = null, planes = [], onClose, onCreado, onGuardado }) {
  const toast = useToast();
  const editando = Boolean(empresa);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      nombre: empresa?.nombre ?? '',
      nit: empresa?.nit ?? '',
      razonSocial: empresa?.razonSocial ?? '',
      planCodigo: planes[0]?.codigo ?? 'completo',
      admin: { nombre: '', usuario: '', email: '' }
    }
  });

  const guardar = async (valores) => {
    try {
      if (editando) {
        const actualizada = await editarEmpresa(empresa.uuid, { nombre: valores.nombre, nit: valores.nit, razonSocial: valores.razonSocial });
        toast.exito('Datos del almacén actualizados');
        onGuardado?.(actualizada);
      } else {
        const resultado = await crearEmpresa(valores);
        toast.exito(`Se creó ${resultado.empresa.nombre}`);
        onCreado?.(resultado);
      }
    } catch (error) {
      if (!aplicarErroresApi(error, setError, CAMPOS)) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={editando ? 'Datos del almacén' : 'Nuevo almacén'}
      descripcion={editando ? empresa.nombre : 'Se crea listo para trabajar: configuración, roles, caja, categorías y su administrador'}
      tamano="md"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="empresa-form" icono={editando ? 'check' : 'plus'} cargando={isSubmitting}>
            {editando ? 'Guardar' : 'Crear almacén'}
          </Button>
        </>
      )}
    >
      <form id="empresa-form" className="empresa-form" onSubmit={handleSubmit(guardar)} noValidate>
        <h3 className="empresa-form__titulo">El almacén</h3>
        <Input
          etiqueta="Nombre"
          requerido
          autoFocus
          className="empresa-form__completo"
          error={errors.nombre?.message}
          {...register('nombre', { required: 'Escribe el nombre del almacén', maxLength: { value: 120, message: 'Máximo 120 caracteres' } })}
        />
        <Input etiqueta="NIT" error={errors.nit?.message} {...register('nit', { maxLength: { value: 30, message: 'Máximo 30 caracteres' } })} />
        <Input etiqueta="Razón social" error={errors.razonSocial?.message} {...register('razonSocial', { maxLength: { value: 150, message: 'Máximo 150 caracteres' } })} />
        {!editando && (
          <>
            <Select
              etiqueta="Plan"
              className="empresa-form__completo"
              error={errors.planCodigo?.message}
              opciones={planes.map((p) => ({ valor: p.codigo, etiqueta: p.nombre }))}
              {...register('planCodigo')}
            />

            <h3 className="empresa-form__titulo">Su administrador</h3>
            <p className="empresa-form__nota">
              Recibe una contraseña temporal que verás una sola vez. Si ya tiene usuario en NexRide (mismo usuario y correo), solo se le da acceso a este almacén.
            </p>
            <Input
              etiqueta="Nombre completo"
              requerido
              className="empresa-form__completo"
              error={errors.admin?.nombre?.message}
              {...register('admin.nombre', { required: 'Escribe el nombre del administrador' })}
            />
            <Input
              etiqueta="Usuario"
              requerido
              icono="user"
              autoComplete="off"
              ayuda="Letras, números, punto o guion"
              error={errors.admin?.usuario?.message}
              {...register('admin.usuario', {
                required: 'Escribe el usuario',
                minLength: { value: 3, message: 'Mínimo 3 caracteres' },
                pattern: { value: /^[a-zA-Z0-9._-]+$/, message: 'Solo letras, números, punto, guion y guion bajo' }
              })}
            />
            <Input
              etiqueta="Correo"
              requerido
              type="email"
              autoComplete="off"
              error={errors.admin?.email?.message}
              {...register('admin.email', REGLA_EMAIL)}
            />
          </>
        )}
      </form>
    </Modal>
  );
}

export default EmpresaFormModal;
