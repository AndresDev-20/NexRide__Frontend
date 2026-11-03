import { useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import PasswordInput from '../../../../components/PasswordInput/PasswordInput';
import { restablecerPassword } from '../../services/usuarios.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { REGLA_PASSWORD } from '../../../../utils/validaciones';
import './RestablecerPasswordModal.css';

/**
 * El administrador le pone una contraseña nueva a otro usuario (por ejemplo, si la olvidó).
 * Las sesiones abiertas de ese usuario se cierran.
 */
function RestablecerPasswordModal({ abierto, usuario, onClose }) {
  const toast = useToast();
  const { register, handleSubmit, control, getValues, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { password: '', confirmacion: '' }
  });

  const password = useWatch({ control, name: 'password' });

  const guardar = async ({ password: nueva }) => {
    try {
      await restablecerPassword(usuario.id, nueva);
      toast.exito(`Contraseña de ${usuario.nombre} restablecida`);
      onClose();
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['password'])) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo="Restablecer contraseña"
      descripcion={usuario ? `${usuario.nombre} (@${usuario.usuario})` : undefined}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="restablecer-form" icono="key" cargando={isSubmitting}>Restablecer</Button>
        </>
      )}
    >
      <form id="restablecer-form" className="restablecer-form" onSubmit={handleSubmit(guardar)} noValidate>
        <p className="restablecer-form__note">
          Sus sesiones abiertas se cerrarán y tendrá que entrar con la contraseña nueva. Entrégasela de forma segura.
        </p>
        <PasswordInput
          etiqueta="Contraseña nueva"
          requerido
          medidor
          autoFocus
          valor={password}
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password', REGLA_PASSWORD)}
        />
        <PasswordInput
          etiqueta="Confirmar contraseña"
          requerido
          autoComplete="new-password"
          error={errors.confirmacion?.message}
          {...register('confirmacion', {
            required: 'Confirma la contraseña',
            validate: (valor) => valor === getValues('password') || 'Las contraseñas no coinciden'
          })}
        />
      </form>
    </Modal>
  );
}

export default RestablecerPasswordModal;
