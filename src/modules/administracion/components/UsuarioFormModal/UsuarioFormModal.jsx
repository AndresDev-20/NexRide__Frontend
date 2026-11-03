import { useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import PasswordInput from '../../../../components/PasswordInput/PasswordInput';
import { crearUsuario, actualizarUsuario } from '../../services/usuarios.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { REGLA_PASSWORD, REGLA_EMAIL } from '../../../../utils/validaciones';
import './UsuarioFormModal.css';

const CAMPOS = ['nombre', 'usuario', 'email', 'documento', 'telefono', 'rolId', 'password'];

/**
 * Crear o editar un usuario.
 * - Sin `usuario` → crear (pide contraseña). Con `usuario` → editar (la contraseña se cambia aparte).
 * - `esUnoMismo`: no puede cambiarse su propio rol.
 * Para que el formulario se llene con otro usuario, el padre le cambia la `key` al abrirlo.
 */
function UsuarioFormModal({ abierto, usuario, roles, esUnoMismo = false, onClose, onGuardado }) {
  const toast = useToast();
  const editando = Boolean(usuario);

  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      nombre: usuario?.nombre ?? '',
      usuario: usuario?.usuario ?? '',
      email: usuario?.email ?? '',
      documento: usuario?.documento ?? '',
      telefono: usuario?.telefono ?? '',
      rolId: usuario?.rolId ? String(usuario.rolId) : '',
      password: ''
    }
  });

  const password = useWatch({ control, name: 'password' });

  const guardar = async (valores) => {
    const datos = {
      nombre: valores.nombre,
      usuario: valores.usuario,
      email: valores.email,
      documento: valores.documento || null,
      telefono: valores.telefono || null,
      rolId: Number(valores.rolId)
    };

    try {
      const guardado = editando
        ? await actualizarUsuario(usuario.id, datos)
        : await crearUsuario({ ...datos, password: valores.password });
      toast.exito(editando ? 'Usuario actualizado' : `Usuario ${guardado.usuario} creado`);
      onGuardado(guardado);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, CAMPOS)) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={editando ? 'Editar usuario' : 'Nuevo usuario'}
      descripcion={editando ? `@${usuario.usuario}` : 'Podrá entrar con su usuario o su email'}
      tamano="md"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="usuario-form" cargando={isSubmitting}>
            {editando ? 'Guardar cambios' : 'Crear usuario'}
          </Button>
        </>
      )}
    >
      <form id="usuario-form" className="usuario-form" onSubmit={handleSubmit(guardar)} noValidate>
        <Input
          etiqueta="Nombre completo"
          requerido
          autoFocus
          className="usuario-form__full"
          error={errors.nombre?.message}
          {...register('nombre', {
            required: 'El nombre es obligatorio',
            maxLength: { value: 120, message: 'Máximo 120 caracteres' }
          })}
        />
        <Input
          etiqueta="Usuario"
          requerido
          icono="user"
          ayuda="Letras, números, punto o guion"
          autoComplete="off"
          error={errors.usuario?.message}
          {...register('usuario', {
            required: 'El usuario es obligatorio',
            minLength: { value: 3, message: 'Mínimo 3 caracteres' },
            maxLength: { value: 50, message: 'Máximo 50 caracteres' },
            pattern: { value: /^[A-Za-z0-9._-]+$/, message: 'Solo letras, números, punto, guion y guion bajo' }
          })}
        />
        <Input
          etiqueta="Email"
          requerido
          type="email"
          autoComplete="off"
          error={errors.email?.message}
          {...register('email', REGLA_EMAIL)}
        />
        <Input
          etiqueta="Documento"
          inputMode="numeric"
          error={errors.documento?.message}
          {...register('documento', { maxLength: { value: 20, message: 'Máximo 20 caracteres' } })}
        />
        <Input
          etiqueta="Teléfono"
          type="tel"
          error={errors.telefono?.message}
          {...register('telefono', { maxLength: { value: 20, message: 'Máximo 20 caracteres' } })}
        />
        <Select
          etiqueta="Rol"
          requerido
          placeholder="Selecciona un rol"
          className="usuario-form__full"
          disabled={esUnoMismo}
          ayuda={esUnoMismo ? 'No puedes cambiar tu propio rol' : undefined}
          opciones={roles.map((rol) => ({ valor: String(rol.id), etiqueta: rol.nombre }))}
          error={errors.rolId?.message}
          {...register('rolId', { required: 'Selecciona un rol' })}
        />
        {!editando && (
          <PasswordInput
            etiqueta="Contraseña"
            requerido
            medidor
            valor={password}
            autoComplete="new-password"
            ayuda="Mínimo 8 caracteres, con letras y números"
            className="usuario-form__full"
            error={errors.password?.message}
            {...register('password', REGLA_PASSWORD)}
          />
        )}
      </form>
    </Modal>
  );
}

export default UsuarioFormModal;
