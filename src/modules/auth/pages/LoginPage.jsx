import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Logo from '../../../components/Logo/Logo';
import Input from '../../../components/Input/Input';
import PasswordInput from '../../../components/PasswordInput/PasswordInput';
import Button from '../../../components/Button/Button';
import Icon from '../../../components/Icon/Icon';
import LoginMoto from '../components/LoginMoto/LoginMoto';
import { useAuth } from '../../../hooks/useAuth';
import { useNegocio } from '../../../hooks/useNegocio';
import { cx } from '../../../utils/clases';
import './LoginPage.css';

// Tiempos de la animación (deben coincidir con LoginMoto.css)
const PAUSA_ESCRITURA = 1200;
const CARGA_MINIMA = 700;
const DURACION_EXITO = 1400;
const DURACION_ERROR = 2000;

const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));

/**
 * Inicio de sesión. La moto acompaña cada paso:
 * escribir → typing, enviar → loading, entrar → success (caballito) y error → choque.
 * Al entrar, GuestRoute la lleva a la página que intentaba abrir (si venía de una).
 */
function LoginPage() {
  const { autenticar, establecerSesion } = useAuth();
  const { nombreNegocio, logo } = useNegocio();
  const [estado, setEstado] = useState('idle');
  const [mensajeError, setMensajeError] = useState('');
  // Cada tecla suma uno: reinicia la espera para volver a reposo
  const [pulsaciones, setPulsaciones] = useState(0);
  // Sesión recibida, esperando a que termine el caballito para abrir el panel
  const [sesionPendiente, setSesionPendiente] = useState(null);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { identificador: '', password: '' }
  });

  // typing → idle cuando deja de escribir
  useEffect(() => {
    if (estado !== 'typing') return undefined;
    const temporizador = setTimeout(() => setEstado('idle'), PAUSA_ESCRITURA);
    return () => clearTimeout(temporizador);
  }, [estado, pulsaciones]);

  // error → idle después del choque
  useEffect(() => {
    if (estado !== 'error') return undefined;
    const temporizador = setTimeout(() => setEstado('idle'), DURACION_ERROR);
    return () => clearTimeout(temporizador);
  }, [estado]);

  // success → abre el panel cuando la moto ya salió de la pantalla.
  // GuestRoute se encarga de llevarla a la página que intentaba abrir.
  useEffect(() => {
    if (estado !== 'success' || !sesionPendiente) return undefined;
    const temporizador = setTimeout(() => establecerSesion(sesionPendiente), DURACION_EXITO);
    return () => clearTimeout(temporizador);
  }, [estado, sesionPendiente, establecerSesion]);

  // Mientras escribe la moto acelera (solo si no está cargando, entrando o chocando)
  const alEscribir = () => {
    setEstado((actual) => (actual === 'idle' || actual === 'typing' ? 'typing' : actual));
    setPulsaciones((n) => n + 1);
  };

  const entrar = async ({ identificador, password }) => {
    setMensajeError('');
    setEstado('loading');

    // La carga dura al menos un momento para que se vea la aceleración
    const [resultado] = await Promise.allSettled([autenticar(identificador, password), esperar(CARGA_MINIMA)]);

    if (resultado.status === 'fulfilled') {
      setSesionPendiente(resultado.value);
      setEstado('success');
      return;
    }

    setMensajeError(resultado.reason?.message || 'No se pudo iniciar sesión');
    setEstado('error');
  };

  const ocupado = estado === 'loading' || estado === 'success';

  return (
    <div className="login-page">
      <section className="login-page__scene">
        <Logo tamano="lg" lema className="login-page__logo" />
        <LoginMoto estado={estado} className="login-page__moto" />
      </section>

      <section className="login-page__panel">
        <form
          className={cx('login-form', estado === 'error' && 'login-form--error', estado === 'success' && 'login-form--success')}
          onSubmit={handleSubmit(entrar)}
          noValidate
        >
          <header className="login-form__header">
            {logo && <img src={logo} alt="" className="login-form__logo" />}
            <h1 className="login-form__title">Bienvenido de nuevo</h1>
            <p className="login-form__subtitle">Ingresa para gestionar <strong>{nombreNegocio}</strong></p>
          </header>

          {mensajeError && (
            <div className="login-form__alert" role="alert">
              <Icon nombre="alert-circle" tamano={20} />
              <span>{mensajeError}</span>
            </div>
          )}

          <Input
            etiqueta="Usuario o email"
            icono="user"
            autoComplete="username"
            autoFocus
            disabled={ocupado}
            error={errors.identificador?.message}
            {...register('identificador', {
              required: 'Escribe tu usuario o email',
              onChange: alEscribir
            })}
          />

          <PasswordInput
            etiqueta="Contraseña"
            autoComplete="current-password"
            disabled={ocupado}
            error={errors.password?.message}
            {...register('password', {
              required: 'Escribe tu contraseña',
              onChange: alEscribir
            })}
          />

          <Button type="submit" tamano="lg" anchoCompleto cargando={estado === 'loading'} disabled={estado === 'success'} iconoDerecha={estado === 'success' ? 'check' : 'chevron-right'}>
            {estado === 'success' ? '¡Listo!' : 'Entrar'}
          </Button>
        </form>

        <p className="login-page__footer">NexRide · by NEXOON</p>
      </section>
    </div>
  );
}

export default LoginPage;
