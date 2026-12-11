import { useForm, useWatch } from 'react-hook-form';
import Logo from '../../../components/Logo/Logo';
import PasswordInput from '../../../components/PasswordInput/PasswordInput';
import Button from '../../../components/Button/Button';
import Icon from '../../../components/Icon/Icon';
import ThemeToggle from '../../../components/ThemeToggle/ThemeToggle';
import { cambiarPassword } from '../services/auth.service';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { aplicarErroresApi } from '../../../utils/erroresFormulario';
import { REGLA_PASSWORD } from '../../../utils/validaciones';
import './PasswordTemporalPage.css';

/**
 * Pantalla obligatoria para quien entró con una contraseña temporal (la puso el administrador
 * o se la dieron al crear su empresa). Hasta cambiarla no puede usar nada más: el backend
 * responde 403 en todas las demás rutas. Al cambiarla, la API entrega una sesión nueva y se
 * abre el panel.
 */
function PasswordTemporalPage() {
  const { usuario, establecerSesion, cerrarSesion } = useAuth();
  const toast = useToast();

  const { register, handleSubmit, control, getValues, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { passwordActual: '', passwordNueva: '', confirmacion: '' }
  });
  const passwordNueva = useWatch({ control, name: 'passwordNueva' });

  const guardar = async (valores) => {
    try {
      establecerSesion(await cambiarPassword(valores));
      toast.exito('Listo. Ya puedes usar el sistema con tu contraseña nueva');
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['passwordActual', 'passwordNueva', 'confirmacion'])) toast.error(error.message);
    }
  };

  return (
    <main className="password-temporal">
      <div className="password-temporal__theme">
        <ThemeToggle />
      </div>

      <form className="password-temporal__card" onSubmit={handleSubmit(guardar)} noValidate>
        <Logo className="password-temporal__logo" />

        <header className="password-temporal__header">
          <span className="password-temporal__icon"><Icon nombre="lock" tamano={26} /></span>
          <h1 className="password-temporal__title">Crea tu contraseña</h1>
          <p className="password-temporal__text">
            Hola, <strong>{usuario?.nombre}</strong>. Entraste con una contraseña temporal. Por seguridad,
            escoge una propia antes de continuar.
          </p>
        </header>

        <PasswordInput
          etiqueta="Contraseña temporal"
          requerido
          autoComplete="current-password"
          autoFocus
          error={errors.passwordActual?.message}
          {...register('passwordActual', { required: 'Escribe la contraseña con la que entraste' })}
        />
        <PasswordInput
          etiqueta="Contraseña nueva"
          requerido
          medidor
          valor={passwordNueva}
          autoComplete="new-password"
          ayuda="Mínimo 8 caracteres, con letras y números"
          error={errors.passwordNueva?.message}
          {...register('passwordNueva', {
            ...REGLA_PASSWORD,
            validate: (valor) => {
              const base = REGLA_PASSWORD.validate(valor);
              if (base !== true) return base;
              return valor !== getValues('passwordActual') || 'Debe ser distinta a la temporal';
            }
          })}
        />
        <PasswordInput
          etiqueta="Confirmar contraseña nueva"
          requerido
          autoComplete="new-password"
          error={errors.confirmacion?.message}
          {...register('confirmacion', {
            required: 'Confirma la contraseña nueva',
            validate: (valor) => valor === getValues('passwordNueva') || 'Las contraseñas no coinciden'
          })}
        />

        <Button type="submit" tamano="lg" anchoCompleto icono="check" cargando={isSubmitting}>
          Guardar y continuar
        </Button>
        <Button variante="ghost" anchoCompleto icono="logout" onClick={cerrarSesion} disabled={isSubmitting}>
          Salir
        </Button>
      </form>
    </main>
  );
}

export default PasswordTemporalPage;
