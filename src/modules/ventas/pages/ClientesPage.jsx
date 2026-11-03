import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import Badge from '../../../components/Badge/Badge';
import ClienteModal from '../components/ClienteModal/ClienteModal';
import { listarClientes } from '../services/clientes.service';
import { useListado } from '../../../hooks/useListado';
import { useAuth } from '../../../hooks/useAuth';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda } from '../../../utils/formatoMoneda';
import './ClientesPage.css';

const FILTROS_ESTADO = {
  '': {},
  con_deuda: { conSaldo: 'true' },
  activos: { activo: 'true' },
  inactivos: { activo: 'false' }
};

/**
 * Clientes: búsqueda por nombre, documento o teléfono, filtro por deuda o estado y lo que debe
 * cada uno. Crear y editar en modal; al tocar uno se abre su detalle con el historial.
 */
function ClientesPage() {
  const navegar = useNavigate();
  const { tienePermiso } = useAuth();
  const puede = { crear: tienePermiso(PERMISOS.CLIENTES_CREAR), editar: tienePermiso(PERMISOS.CLIENTES_EDITAR) };

  const [filtros, setFiltros] = useState({ q: '', estado: '', page: 1 });
  const [modal, setModal] = useState({ abierto: false, cliente: null, apertura: 0 });

  const servicio = useCallback(({ estado, ...resto }) => listarClientes({ ...resto, ...FILTROS_ESTADO[estado] }), []);
  const { datos, meta, cargando, error, recargar } = useListado(servicio, filtros);
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);
  const abrirModal = (cliente = null) => setModal((m) => ({ abierto: true, cliente, apertura: m.apertura + 1 }));

  const columnas = [
    {
      clave: 'nombre',
      titulo: 'Cliente',
      principal: true,
      render: (c) => (
        <span className="clientes-page__nombre">
          <strong>{c.nombre}</strong>
          <small>{c.tipoDocumento} {c.documento}</small>
        </span>
      )
    },
    { clave: 'telefono', titulo: 'Teléfono', render: (c) => c.telefono || '—' },
    { clave: 'email', titulo: 'Correo', ocultarEnMovil: true, render: (c) => c.email || '—' },
    {
      clave: 'saldo',
      titulo: 'Nos debe',
      alinear: 'derecha',
      render: (c) => (c.saldoPendiente > 0 ? <strong className="tabular clientes-page__deuda">{formatoMoneda(c.saldoPendiente)}</strong> : <span className="clientes-page__muted">—</span>)
    },
    { clave: 'activo', titulo: 'Estado', ocultarEnMovil: true, render: (c) => <Badge variante={c.activo ? 'success' : 'neutral'} punto>{c.activo ? 'Activo' : 'Inactivo'}</Badge> },
    ...(puede.editar ? [{
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (c) => (
        <Button variante="ghost" tamano="sm" icono="edit" soloIcono title="Editar" aria-label={`Editar ${c.nombre}`} onClick={(e) => { e.stopPropagation(); abrirModal(c); }} />
      )
    }] : [])
  ];

  const hayFiltros = filtros.q || filtros.estado;

  return (
    <div className="clientes-page">
      <PageHeader
        titulo="Clientes"
        descripcion="Quién te compra y quién te debe"
        acciones={puede.crear && <Button icono="user-plus" onClick={() => abrirModal()}>Nuevo cliente</Button>}
      />

      <div className="clientes-page__filtros">
        <SearchBar placeholder="Nombre, documento o teléfono" onBuscar={buscar} />
        <SegmentedControl
          etiqueta="Mostrar"
          valor={filtros.estado}
          onCambiar={(estado) => setFiltros((f) => ({ ...f, estado, page: 1 }))}
          opciones={[
            { valor: '', etiqueta: 'Todos' },
            { valor: 'con_deuda', etiqueta: 'Con deuda' },
            { valor: 'activos', etiqueta: 'Activos' },
            { valor: 'inactivos', etiqueta: 'Inactivos' }
          ]}
        />
      </div>

      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={(c) => navegar(`/clientes/${c.id}`)}
        vacio={hayFiltros
          ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ningún cliente coincide con la búsqueda o el filtro' }
          : {
            icono: 'users',
            titulo: 'Aún no hay clientes',
            descripcion: 'Se crean aquí o desde el punto de venta. Las ventas sin cliente quedan a nombre de "Consumidor final"',
            accion: puede.crear && <Button icono="user-plus" onClick={() => abrirModal()}>Nuevo cliente</Button>
          }}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />

      <ClienteModal
        key={modal.apertura}
        abierto={modal.abierto}
        cliente={modal.cliente}
        onClose={() => setModal((m) => ({ ...m, abierto: false }))}
        onGuardado={() => {
          setModal((m) => ({ ...m, abierto: false }));
          recargar();
        }}
      />
    </div>
  );
}

export default ClientesPage;
