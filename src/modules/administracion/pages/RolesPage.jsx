import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import Badge from '../../../components/Badge/Badge';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import { listarRoles, eliminarRol } from '../services/roles.service';
import { useListado } from '../../../hooks/useListado';
import { usePermiso } from '../../../hooks/usePermiso';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import './RolesPage.css';

/**
 * Listado de roles con cuántos usuarios y permisos tiene cada uno.
 * Crear y editar abren la página con la matriz de permisos (RolFormPage).
 */
function RolesPage() {
  const navegar = useNavigate();
  const toast = useToast();
  const puedeCrear = usePermiso(PERMISOS.ROLES_CREAR);
  const puedeEditar = usePermiso(PERMISOS.ROLES_EDITAR);
  const puedeEliminar = usePermiso(PERMISOS.ROLES_ELIMINAR);

  const [filtros, setFiltros] = useState({ q: '', page: 1 });
  const [aEliminar, setAEliminar] = useState({ rol: null, abierto: false });
  const [eliminando, setEliminando] = useState(false);

  const { datos, meta, cargando, error, recargar } = useListado(listarRoles, filtros);
  const buscar = useCallback((q) => setFiltros({ q, page: 1 }), []);

  const eliminar = async () => {
    setEliminando(true);
    try {
      await eliminarRol(aEliminar.rol.id);
      toast.exito(`Rol ${aEliminar.rol.nombre} eliminado`);
      setAEliminar((actual) => ({ ...actual, abierto: false }));
      recargar();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setEliminando(false);
    }
  };

  const columnas = [
    {
      clave: 'nombre',
      titulo: 'Rol',
      principal: true,
      render: (rol) => (
        <span className="roles-page__name">
          {rol.nombre}
          {rol.esSistema && <Badge variante="primary" icono="lock">Sistema</Badge>}
        </span>
      )
    },
    {
      clave: 'descripcion',
      titulo: 'Descripción',
      ocultarEnMovil: true,
      render: (rol) => <span className="roles-page__muted">{rol.descripcion || '—'}</span>
    },
    { clave: 'totalUsuarios', titulo: 'Usuarios', alinear: 'centro', render: (rol) => <span className="tabular">{rol.totalUsuarios}</span> },
    { clave: 'totalPermisos', titulo: 'Permisos', alinear: 'centro', render: (rol) => <span className="tabular">{rol.totalPermisos}</span> },
    {
      clave: 'activo',
      titulo: 'Estado',
      render: (rol) => <Badge variante={rol.activo ? 'success' : 'neutral'} punto>{rol.activo ? 'Activo' : 'Inactivo'}</Badge>
    },
    {
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (rol) => (
        <span className="roles-page__actions">
          <Button
            variante="ghost"
            tamano="sm"
            icono={puedeEditar && !rol.esSistema ? 'edit' : 'eye'}
            soloIcono
            title={puedeEditar && !rol.esSistema ? 'Editar' : 'Ver'}
            aria-label={`${puedeEditar && !rol.esSistema ? 'Editar' : 'Ver'} el rol ${rol.nombre}`}
            onClick={(e) => {
              e.stopPropagation();
              navegar(`/administracion/roles/${rol.id}`);
            }}
          />
          {puedeEliminar && !rol.esSistema && (
            <Button
              variante="ghost"
              tamano="sm"
              icono="trash"
              soloIcono
              className="roles-page__delete"
              disabled={rol.totalUsuarios > 0}
              title={rol.totalUsuarios > 0 ? 'Tiene usuarios asignados: desactívalo en lugar de eliminarlo' : 'Eliminar'}
              aria-label={`Eliminar el rol ${rol.nombre}`}
              onClick={(e) => {
                e.stopPropagation();
                setAEliminar({ rol, abierto: true });
              }}
            />
          )}
        </span>
      )
    }
  ];

  return (
    <div className="roles-page">
      <PageHeader
        titulo="Roles y permisos"
        descripcion="Cada rol define qué puede hacer quien lo tenga"
        acciones={puedeCrear && <Button icono="plus" onClick={() => navegar('/administracion/roles/nuevo')}>Nuevo rol</Button>}
      />

      <SearchBar placeholder="Buscar rol" onBuscar={buscar} />

      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={(rol) => navegar(`/administracion/roles/${rol.id}`)}
        vacio={filtros.q
          ? { titulo: 'Sin resultados', descripcion: `Ningún rol coincide con "${filtros.q}"` }
          : { titulo: 'No hay roles' }}
      />

      <Pagination meta={meta} onCambiar={(page) => setFiltros((actual) => ({ ...actual, page }))} />

      <ConfirmDialog
        abierto={aEliminar.abierto}
        titulo={`¿Eliminar el rol ${aEliminar.rol?.nombre}?`}
        mensaje="Esta acción no se puede deshacer. Quedará registrada en la auditoría."
        textoConfirmar="Sí, eliminar"
        cargando={eliminando}
        onConfirm={eliminar}
        onCancel={() => setAEliminar((actual) => ({ ...actual, abierto: false }))}
      />
    </div>
  );
}

export default RolesPage;
