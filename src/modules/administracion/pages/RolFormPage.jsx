import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Input from '../../../components/Input/Input';
import Textarea from '../../../components/Textarea/Textarea';
import Switch from '../../../components/Switch/Switch';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Icon from '../../../components/Icon/Icon';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import PermisosMatriz from '../components/PermisosMatriz/PermisosMatriz';
import { obtenerRol, crearRol, actualizarRol, asignarPermisos, listarPermisos } from '../services/roles.service';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { aplicarErroresApi } from '../../../utils/erroresFormulario';
import { PERMISOS } from '../../../utils/permisos';
import { cx } from '../../../utils/clases';
import './RolFormPage.css';

// Cuántos permisos se agregaron o quitaron respecto a como estaba el rol
const contarCambios = (inicial, actual) => {
  let cambios = 0;
  actual.forEach((id) => { if (!inicial.has(id)) cambios += 1; });
  inicial.forEach((id) => { if (!actual.has(id)) cambios += 1; });
  return cambios;
};

/**
 * Crear (/administracion/roles/nuevo) o editar (/administracion/roles/:id) un rol con su matriz
 * de permisos. El rol Administrador y quien no tiene permiso de editar lo ven en solo lectura.
 * Si cambian los permisos de un rol con usuarios, se avisa que tendrán que volver a entrar.
 */
function RolFormPage() {
  const { id } = useParams();
  const creando = !id;
  const navegar = useNavigate();
  const toast = useToast();
  const { usuario: yo, tienePermiso } = useAuth();

  const [carga, setCarga] = useState({ cargando: true, error: null, grupos: [], rol: null });
  const [permisosIniciales, setPermisosIniciales] = useState(new Set());
  const [seleccionados, setSeleccionados] = useState(new Set());
  const [confirmar, setConfirmar] = useState(false);
  const [intento, setIntento] = useState(0);

  const { register, handleSubmit, reset, setError, control, setValue, formState: { errors, isSubmitting, isDirty } } = useForm({
    defaultValues: { nombre: '', descripcion: '', activo: true }
  });

  useEffect(() => {
    let vigente = true;
    Promise.all([listarPermisos(), creando ? Promise.resolve(null) : obtenerRol(id)])
      .then(([grupos, rol]) => {
        if (!vigente) return;
        const ids = new Set(rol?.permisoIds ?? []);
        setPermisosIniciales(ids);
        setSeleccionados(new Set(ids));
        if (rol) reset({ nombre: rol.nombre, descripcion: rol.descripcion ?? '', activo: rol.activo });
        setCarga({ cargando: false, error: null, grupos, rol });
      })
      .catch((error) => vigente && setCarga({ cargando: false, error, grupos: [], rol: null }));
    return () => {
      vigente = false;
    };
  }, [id, creando, reset, intento]);

  const { cargando, error, grupos, rol } = carga;
  const esSistema = Boolean(rol?.esSistema);
  const puedeGuardar = creando ? tienePermiso(PERMISOS.ROLES_CREAR) : tienePermiso(PERMISOS.ROLES_EDITAR) && !esSistema;
  const cambiosPermisos = contarCambios(permisosIniciales, seleccionados);
  const totalCambios = cambiosPermisos + (isDirty ? 1 : 0);
  const esMiRol = rol && rol.id === yo.rol.id;
  const activo = useWatch({ control, name: 'activo' });

  const guardar = async (valores) => {
    try {
      if (creando) {
        const nuevo = await crearRol({ nombre: valores.nombre, descripcion: valores.descripcion || null, permisoIds: [...seleccionados] });
        toast.exito(`Rol ${nuevo.nombre} creado`);
        navegar('/administracion/roles');
        return;
      }

      if (isDirty) {
        await actualizarRol(rol.id, { nombre: valores.nombre, descripcion: valores.descripcion || null, activo: valores.activo });
      }
      if (cambiosPermisos > 0) {
        await asignarPermisos(rol.id, [...seleccionados]);
      }
      toast.exito('Rol actualizado');
      // Si era mi propio rol, la siguiente petición pedirá entrar de nuevo
      navegar('/administracion/roles');
    } catch (err) {
      if (!aplicarErroresApi(err, setError, ['nombre', 'descripcion'])) toast.error(err.message);
    } finally {
      setConfirmar(false);
    }
  };

  // Si cambian permisos de un rol con usuarios (o el mío), primero se confirma
  const alEnviar = (evento) => {
    evento.preventDefault();
    const requiereAviso = !creando && cambiosPermisos > 0 && (rol.totalUsuarios > 0 || esMiRol);
    if (requiereAviso) {
      handleSubmit(() => setConfirmar(true))(evento);
    } else {
      handleSubmit(guardar)(evento);
    }
  };

  if (error) {
    return (
      <div className="rol-form-page">
        <PageHeader titulo="Rol" volverA="/administracion/roles" />
        <EmptyState variante="error" descripcion={error.message} onReintentar={() => {
          setCarga((c) => ({ ...c, cargando: true, error: null }));
          setIntento((n) => n + 1);
        }} />
      </div>
    );
  }

  const titulo = creando ? 'Nuevo rol' : (rol?.nombre ?? 'Rol');

  return (
    <form className="rol-form-page" onSubmit={alEnviar} noValidate>
      <PageHeader
        titulo={cargando ? <Skeleton ancho="12rem" alto="2rem" /> : titulo}
        descripcion={creando ? 'Ponle un nombre y escoge qué puede hacer' : 'Datos del rol y sus permisos'}
        volverA="/administracion/roles"
      />

      {esSistema && (
        <div className="rol-form-page__notice">
          <Icon nombre="lock" tamano={20} />
          <span>El rol <strong>Administrador</strong> siempre tiene todos los permisos y no se puede modificar.</span>
        </div>
      )}

      <div className="rol-form-page__layout">
        <Card titulo="Datos del rol" className="rol-form-page__datos">
          {cargando ? (
            <Skeleton lineas={4} />
          ) : (
            <div className="rol-form-page__fields">
              <Input
                etiqueta="Nombre"
                requerido
                disabled={!puedeGuardar}
                placeholder="Ej: Cajero, Bodeguero"
                error={errors.nombre?.message}
                {...register('nombre', {
                  required: 'El nombre es obligatorio',
                  maxLength: { value: 60, message: 'Máximo 60 caracteres' }
                })}
              />
              <Textarea
                etiqueta="Descripción"
                filas={3}
                disabled={!puedeGuardar}
                placeholder="¿Qué hace este rol?"
                error={errors.descripcion?.message}
                {...register('descripcion', { maxLength: { value: 255, message: 'Máximo 255 caracteres' } })}
              />
              {!creando && (
                <Switch
                  etiqueta={activo ? 'Rol activo' : 'Rol inactivo'}
                  descripcion="Los usuarios de un rol inactivo no pueden entrar"
                  disabled={!puedeGuardar}
                  checked={activo}
                  onChange={(e) => setValue('activo', e.target.checked, { shouldDirty: true })}
                />
              )}
              {!creando && rol && (
                <div className="rol-form-page__stats">
                  <Badge variante="neutral" icono="users">{rol.totalUsuarios} usuario{rol.totalUsuarios === 1 ? '' : 's'}</Badge>
                  <Badge variante="primary" icono="shield">{seleccionados.size} permiso{seleccionados.size === 1 ? '' : 's'}</Badge>
                </div>
              )}
            </div>
          )}
        </Card>

        <Card
          titulo="Permisos"
          descripcion="Marca lo que puede hacer este rol. En el menú solo verá los módulos que tenga."
          className="rol-form-page__permisos"
        >
          {cargando ? (
            <div className="rol-form-page__skeletons">
              {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} forma="rectangulo" alto="9rem" />)}
            </div>
          ) : (
            <PermisosMatriz
              grupos={grupos}
              seleccionados={seleccionados}
              onCambiar={setSeleccionados}
              soloLectura={!puedeGuardar}
            />
          )}
        </Card>
      </div>

      {puedeGuardar && !cargando && (
        <div className={cx('rol-form-page__bar', totalCambios > 0 && 'rol-form-page__bar--dirty')}>
          <span className="rol-form-page__bar-text">
            {creando
              ? `${seleccionados.size} permiso${seleccionados.size === 1 ? '' : 's'} seleccionado${seleccionados.size === 1 ? '' : 's'}`
              : totalCambios > 0 ? 'Tienes cambios sin guardar' : 'Sin cambios'}
          </span>
          <div className="rol-form-page__bar-actions">
            <Button variante="secondary" onClick={() => navegar('/administracion/roles')} disabled={isSubmitting}>Cancelar</Button>
            <Button type="submit" icono="check" cargando={isSubmitting && !confirmar} disabled={!creando && totalCambios === 0}>
              {creando ? 'Crear rol' : 'Guardar'}
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        abierto={confirmar}
        variante="warning"
        titulo="¿Guardar los permisos?"
        mensaje={esMiRol
          ? 'Estás cambiando los permisos de tu propio rol: tendrás que volver a iniciar sesión.'
          : `Los ${rol?.totalUsuarios} usuario(s) con este rol tendrán que volver a iniciar sesión para recibir los cambios.`}
        textoConfirmar="Sí, guardar"
        cargando={isSubmitting}
        onConfirm={handleSubmit(guardar)}
        onCancel={() => setConfirmar(false)}
      />
    </form>
  );
}

export default RolFormPage;
