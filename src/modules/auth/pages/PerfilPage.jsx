import { useForm, useWatch } from 'react-hook-form';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Input from '../../../components/Input/Input';
import PasswordInput from '../../../components/PasswordInput/PasswordInput';
import Button from '../../../components/Button/Button';
import Avatar from '../../../components/Avatar/Avatar';
import Badge from '../../../components/Badge/Badge';
import AparienciaAjustes from '../../../components/AparienciaAjustes/AparienciaAjustes';
import { actualizarPerfil, cambiarPassword } from '../services/auth.service';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { aplicarErroresApi } from '../../../utils/erroresFormulario';
import { REGLA_PASSWORD, REGLA_EMAIL } from '../../../utils/validaciones';
import { formatearFechaHora } from '../../../utils/fechas';
import './PerfilPage.css';

/**
 * Mi perfil: ver y editar mis datos de contacto, y cambiar mi contraseña.
 * Al cambiar la contraseña las demás sesiones se cierran y esta sigue con el token nuevo.
 */
function PerfilPage() {
  const { usuario, permisos, actualizarPerfil: aplicarPerfil, actualizarToken } = useAuth();
  const toast = useToast();

  const datos = useForm({
    defaultValues: { nombre: usuario.nombre, email: usuario.email, telefono: usuario.telefono ?? '' }
  });

  const clave = useForm({
    defaultValues: { passwordActual: '', passwordNueva: '', confirmacion: '' }
  });

  const passwordNueva = useWatch({ control: clave.control, name: 'passwordNueva' });

  const guardarDatos = async (valores) => {
    try {
      const perfil = await actualizarPerfil({ ...valores, telefono: valores.telefono || null });
      aplicarPerfil(perfil);
      datos.reset({ nombre: perfil.usuario.nombre, email: perfil.usuario.email, telefono: perfil.usuario.telefono ?? '' });
      toast.exito('Tus datos se actualizaron');
    } catch (error) {
      if (!aplicarErroresApi(error, datos.setError, ['nombre', 'email', 'telefono'])) toast.error(error.message);
    }
  };

  const guardarClave = async (valores) => {
    try {
      const { token } = await cambiarPassword(valores);
      actualizarToken(token);
      clave.reset();
      toast.exito('Tu contraseña se cambió. Las demás sesiones se cerraron');
    } catch (error) {
      if (!aplicarErroresApi(error, clave.setError, ['passwordActual', 'passwordNueva', 'confirmacion'])) toast.error(error.message);
    }
  };

  const erroresDatos = datos.formState.errors;
  const erroresClave = clave.formState.errors;

  return (
    <div className="perfil-page">
      <PageHeader titulo="Mi perfil" descripcion="Tus datos y tu contraseña" />

      <section className="perfil-page__hero">
        <Avatar nombre={usuario.nombre} tamano="lg" />
        <div className="perfil-page__identity">
          <h2 className="perfil-page__name">{usuario.nombre}</h2>
          <p className="perfil-page__login">@{usuario.usuario}</p>
          <div className="perfil-page__badges">
            <Badge variante={usuario.rol.esAdmin ? 'primary' : 'neutral'} icono="shield">{usuario.rol.nombre}</Badge>
            <Badge variante="accent">{permisos.size} permisos</Badge>
          </div>
        </div>
        <p className="perfil-page__last">
          Último acceso<br />
          <strong>{usuario.ultimoAcceso ? formatearFechaHora(usuario.ultimoAcceso) : '—'}</strong>
        </p>
      </section>

      <div className="perfil-page__grid">
        <Card titulo="Mis datos" descripcion="Tu usuario y tu rol solo los cambia un administrador">
          <form className="perfil-page__form" onSubmit={datos.handleSubmit(guardarDatos)} noValidate>
            <Input
              etiqueta="Nombre completo"
              requerido
              error={erroresDatos.nombre?.message}
              {...datos.register('nombre', {
                required: 'El nombre es obligatorio',
                maxLength: { value: 120, message: 'Máximo 120 caracteres' }
              })}
            />
            <Input
              etiqueta="Email"
              type="email"
              requerido
              error={erroresDatos.email?.message}
              {...datos.register('email', REGLA_EMAIL)}
            />
            <Input
              etiqueta="Teléfono"
              type="tel"
              error={erroresDatos.telefono?.message}
              {...datos.register('telefono', { maxLength: { value: 20, message: 'Máximo 20 caracteres' } })}
            />
            <Input etiqueta="Usuario" value={usuario.usuario} disabled readOnly icono="user" />
            <div className="perfil-page__actions">
              <Button type="submit" cargando={datos.formState.isSubmitting} disabled={!datos.formState.isDirty}>
                Guardar cambios
              </Button>
            </div>
          </form>
        </Card>

        <Card titulo="Cambiar contraseña" descripcion="Al cambiarla se cierran tus sesiones en otros equipos">
          <form className="perfil-page__form" onSubmit={clave.handleSubmit(guardarClave)} noValidate>
            <PasswordInput
              etiqueta="Contraseña actual"
              requerido
              autoComplete="current-password"
              error={erroresClave.passwordActual?.message}
              {...clave.register('passwordActual', { required: 'Escribe tu contraseña actual' })}
            />
            <PasswordInput
              etiqueta="Contraseña nueva"
              requerido
              medidor
              valor={passwordNueva}
              autoComplete="new-password"
              ayuda="Mínimo 8 caracteres, con letras y números"
              error={erroresClave.passwordNueva?.message}
              {...clave.register('passwordNueva', {
                ...REGLA_PASSWORD,
                validate: (valor) => {
                  const base = REGLA_PASSWORD.validate(valor);
                  if (base !== true) return base;
                  return valor !== clave.getValues('passwordActual') || 'Debe ser distinta a la actual';
                }
              })}
            />
            <PasswordInput
              etiqueta="Confirmar contraseña nueva"
              requerido
              autoComplete="new-password"
              error={erroresClave.confirmacion?.message}
              {...clave.register('confirmacion', {
                required: 'Confirma la contraseña nueva',
                validate: (valor) => valor === clave.getValues('passwordNueva') || 'Las contraseñas no coinciden'
              })}
            />
            <div className="perfil-page__actions">
              <Button type="submit" icono="lock" cargando={clave.formState.isSubmitting}>Cambiar contraseña</Button>
            </div>
          </form>
        </Card>

        <Card titulo="Apariencia" descripcion="Se guarda solo en este equipo" className="perfil-page__apariencia">
          <AparienciaAjustes />
        </Card>
      </div>
    </div>
  );
}

export default PerfilPage;
