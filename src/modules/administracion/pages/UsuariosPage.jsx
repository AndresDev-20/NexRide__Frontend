import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import Select from '../../../components/Select/Select';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import Switch from '../../../components/Switch/Switch';
import Badge from '../../../components/Badge/Badge';
import Avatar from '../../../components/Avatar/Avatar';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import UsuarioFormModal from '../components/UsuarioFormModal/UsuarioFormModal';
import AvisoPlan from '../../../components/AvisoPlan/AvisoPlan';
import RestablecerPasswordModal from '../components/RestablecerPasswordModal/RestablecerPasswordModal';
import { listarUsuarios, cambiarEstadoUsuario, eliminarUsuario } from '../services/usuarios.service';
import { listarRolesParaSelect } from '../services/roles.service';
import { useListado } from '../../../hooks/useListado';
import { useLimitePlan } from '../../../hooks/useLimitePlan';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatearFechaHora } from '../../../utils/fechas';
import './UsuariosPage.css';

const FILTROS_INICIALES = { q: '', rolId: '', activo: '', page: 1 };

/**
 * Administración de usuarios: listado con búsqueda y filtros, crear y editar en modal,
 * activar o desactivar con el switch, restablecer contraseña y eliminar.
 * Los botones se esconden según los permisos del rol.
 */
function UsuariosPage() {
  const { usuario: yo, tienePermiso } = useAuth();
  const toast = useToast();
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [roles, setRoles] = useState([]);
  // { tipo: 'formulario' | 'password' | 'eliminar' | 'desactivar', usuario, abierto, apertura }
  const [dialogo, setDialogo] = useState({ tipo: null, usuario: null, abierto: false, apertura: 0 });
  const [procesando, setProcesando] = useState(null);

  const { datos, meta, cargando, error, recargar, reemplazar } = useListado(listarUsuarios, filtros);
  // Se vuelve a preguntar cada vez que cambia la lista (crear, activar, desactivar)
  const limite = useLimitePlan('usuarios', datos);

  const puede = {
    crear: tienePermiso(PERMISOS.USUARIOS_CREAR),
    editar: tienePermiso(PERMISOS.USUARIOS_EDITAR),
    estado: tienePermiso(PERMISOS.USUARIOS_DESACTIVAR),
    password: tienePermiso(PERMISOS.USUARIOS_RESTABLECER_PASSWORD),
    eliminar: tienePermiso(PERMISOS.USUARIOS_ELIMINAR)
  };

  useEffect(() => {
    listarRolesParaSelect().then(setRoles).catch(() => setRoles([]));
  }, []);

  const filtrar = (cambios) => setFiltros((actual) => ({ ...actual, ...cambios, page: 1 }));
  const buscar = useCallback((q) => setFiltros((actual) => ({ ...actual, q, page: 1 })), []);

  // `apertura` cambia en cada apertura: sirve de key para que el formulario arranque limpio
  const abrir = (tipo, usuario = null) => setDialogo({ tipo, usuario, abierto: true, apertura: Date.now() });
  const cerrar = () => setDialogo((actual) => ({ ...actual, abierto: false }));

  const cambiarEstado = async (usuario, activo) => {
    setProcesando(usuario.id);
    try {
      const actualizado = await cambiarEstadoUsuario(usuario.id, activo);
      reemplazar(actualizado);
      toast.exito(activo ? `Se activó a ${usuario.nombre}` : `Se desactivó a ${usuario.nombre}`);
      cerrar();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(null);
    }
  };

  // Desactivar pide confirmación; activar no
  const alCambiarSwitch = (usuario, activo) => {
    if (activo) cambiarEstado(usuario, true);
    else abrir('desactivar', usuario);
  };

  const eliminar = async () => {
    const { usuario } = dialogo;
    setProcesando(usuario.id);
    try {
      await eliminarUsuario(usuario.id);
      toast.exito(`Se eliminó a ${usuario.nombre}`);
      cerrar();
      recargar();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(null);
    }
  };

  const alGuardar = () => {
    cerrar();
    recargar();
  };

  const columnas = [
    {
      clave: 'nombre',
      titulo: 'Usuario',
      principal: true,
      render: (u) => (
        <span className="usuarios-page__user">
          <Avatar nombre={u.nombre} tamano="sm" inactivo={!u.activo} />
          <span className="usuarios-page__user-text">
            <span className="usuarios-page__user-name">
              {u.nombre}
              {u.id === yo.id && <Badge variante="accent">Tú</Badge>}
            </span>
            <span className="usuarios-page__user-login">@{u.usuario}</span>
          </span>
        </span>
      )
    },
    { clave: 'email', titulo: 'Email', ocultarEnMovil: true, soloMonitor: true },
    {
      clave: 'rol',
      titulo: 'Rol',
      render: (u) => <Badge variante={u.rol?.esSistema ? 'primary' : 'neutral'}>{u.rol?.nombre}</Badge>
    },
    {
      clave: 'activo',
      titulo: 'Estado',
      render: (u) => (puede.estado ? (
        <Switch
          checked={u.activo}
          disabled={u.id === yo.id || procesando === u.id}
          onChange={(e) => alCambiarSwitch(u, e.target.checked)}
          etiqueta={u.activo ? 'Activo' : 'Inactivo'}
          aria-label={`${u.activo ? 'Desactivar' : 'Activar'} a ${u.nombre}`}
        />
      ) : (
        <Badge variante={u.activo ? 'success' : 'neutral'} punto>{u.activo ? 'Activo' : 'Inactivo'}</Badge>
      ))
    },
    {
      clave: 'ultimoAcceso',
      titulo: 'Último acceso',
      ocultarEnMovil: true,
      render: (u) => <span className="usuarios-page__muted">{u.ultimoAcceso ? formatearFechaHora(u.ultimoAcceso) : 'Nunca'}</span>
    },
    {
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (u) => (
        <span className="usuarios-page__actions">
          {puede.editar && (
            <Button variante="ghost" tamano="sm" icono="edit" soloIcono aria-label={`Editar a ${u.nombre}`} title="Editar" onClick={() => abrir('formulario', u)} />
          )}
          {puede.password && u.id !== yo.id && (
            <Button variante="ghost" tamano="sm" icono="key" soloIcono aria-label={`Restablecer la contraseña de ${u.nombre}`} title="Restablecer contraseña" onClick={() => abrir('password', u)} />
          )}
          {puede.eliminar && u.id !== yo.id && (
            <Button variante="ghost" tamano="sm" icono="trash" soloIcono aria-label={`Eliminar a ${u.nombre}`} title="Eliminar" onClick={() => abrir('eliminar', u)} className="usuarios-page__delete" />
          )}
        </span>
      )
    }
  ];

  const hayFiltros = filtros.q || filtros.rolId || filtros.activo;

  return (
    <div className="usuarios-page">
      <PageHeader
        titulo="Usuarios"
        descripcion="Personas que pueden entrar al sistema y su rol"
        acciones={puede.crear && (
          <Button
            icono="user-plus"
            onClick={() => abrir('formulario')}
            disabled={limite?.lleno}
            title={limite?.lleno ? 'Llegaste al tope de usuarios de tu plan' : undefined}
          >
            Nuevo usuario
          </Button>
        )}
      />

      <AvisoPlan tipo="usuarios" limite={limite} />

      <div className="usuarios-page__filters">
        <SearchBar placeholder="Buscar por nombre, usuario, email o documento" onBuscar={buscar} className="usuarios-page__search" />
        <Select
          aria-label="Filtrar por rol"
          value={filtros.rolId}
          onChange={(e) => filtrar({ rolId: e.target.value })}
          opciones={[{ valor: '', etiqueta: 'Todos los roles' }, ...roles.map((r) => ({ valor: String(r.id), etiqueta: r.nombre }))]}
        />
        <Select
          aria-label="Filtrar por estado"
          value={filtros.activo}
          onChange={(e) => filtrar({ activo: e.target.value })}
          opciones={[
            { valor: '', etiqueta: 'Todos los estados' },
            { valor: 'true', etiqueta: 'Activos' },
            { valor: 'false', etiqueta: 'Inactivos' }
          ]}
        />
      </div>

      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        vacio={hayFiltros
          ? { titulo: 'Sin resultados', descripcion: 'Ningún usuario coincide con la búsqueda o los filtros' }
          : { titulo: 'Aún no hay usuarios', descripcion: 'Crea el primero para que pueda entrar al sistema' }}
      />

      <Pagination meta={meta} onCambiar={(page) => setFiltros((actual) => ({ ...actual, page }))} />

      <UsuarioFormModal
        key={`form-${dialogo.tipo === 'formulario' ? dialogo.apertura : 0}`}
        abierto={dialogo.tipo === 'formulario' && dialogo.abierto}
        usuario={dialogo.usuario}
        roles={roles}
        esUnoMismo={dialogo.usuario?.id === yo.id}
        onClose={cerrar}
        onGuardado={alGuardar}
      />

      <RestablecerPasswordModal
        key={`pass-${dialogo.tipo === 'password' ? dialogo.apertura : 0}`}
        abierto={dialogo.tipo === 'password' && dialogo.abierto}
        usuario={dialogo.usuario}
        onClose={cerrar}
      />

      <ConfirmDialog
        abierto={dialogo.tipo === 'desactivar' && dialogo.abierto}
        titulo={`¿Desactivar a ${dialogo.usuario?.nombre}?`}
        mensaje="No podrá entrar al sistema y sus sesiones abiertas se cerrarán. Puedes activarlo de nuevo cuando quieras."
        textoConfirmar="Sí, desactivar"
        variante="warning"
        cargando={procesando === dialogo.usuario?.id}
        onConfirm={() => cambiarEstado(dialogo.usuario, false)}
        onCancel={cerrar}
      />

      <ConfirmDialog
        abierto={dialogo.tipo === 'eliminar' && dialogo.abierto}
        titulo={`¿Eliminar a ${dialogo.usuario?.nombre}?`}
        mensaje="Ya no aparecerá en la lista ni podrá entrar. Su historial (ventas, auditoría) se conserva. Su usuario y email no se podrán volver a usar."
        textoConfirmar="Sí, eliminar"
        cargando={procesando === dialogo.usuario?.id}
        onConfirm={eliminar}
        onCancel={cerrar}
      />
    </div>
  );
}

export default UsuariosPage;
