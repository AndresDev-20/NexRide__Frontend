import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import Badge from '../../../components/Badge/Badge';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import ProveedorModal from '../components/ProveedorModal/ProveedorModal';
import { listarProveedores, cambiarEstadoProveedor, eliminarProveedor } from '../services/proveedores.service';
import { useListado } from '../../../hooks/useListado';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import './ProveedoresPage.css';

// Cada opción del filtro se traduce a los parámetros de la API
const FILTROS_ESTADO = {
  '': {},
  activos: { activo: 'true' },
  inactivos: { activo: 'false' },
  con_deuda: { conSaldo: 'true' }
};

/**
 * Proveedores: búsqueda, filtro por estado o deuda, saldo pendiente de cada uno,
 * crear y editar en modal, activar o desactivar y eliminar (solo sin compras).
 */
function ProveedoresPage() {
  const navegar = useNavigate();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = {
    crear: tienePermiso(PERMISOS.PROVEEDORES_CREAR),
    editar: tienePermiso(PERMISOS.PROVEEDORES_EDITAR),
    eliminar: tienePermiso(PERMISOS.PROVEEDORES_ELIMINAR),
    comprar: tienePermiso(PERMISOS.COMPRAS_CREAR)
  };

  const [filtros, setFiltros] = useState({ q: '', estado: '', page: 1 });
  const [modal, setModal] = useState({ abierto: false, proveedor: null, apertura: 0 });
  const [confirmar, setConfirmar] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const servicio = useCallback(({ estado, ...resto }) => listarProveedores({ ...resto, ...FILTROS_ESTADO[estado] }), []);
  const { datos, meta, cargando, error, recargar, reemplazar } = useListado(servicio, filtros);
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);

  const abrirModal = (proveedor = null) => setModal((m) => ({ abierto: true, proveedor, apertura: m.apertura + 1 }));

  const ejecutar = async () => {
    const { accion, proveedor } = confirmar;
    setProcesando(true);
    try {
      if (accion === 'eliminar') {
        await eliminarProveedor(proveedor.id);
        toast.exito(`Proveedor ${proveedor.nombre} eliminado`);
        recargar();
      } else {
        const actualizado = await cambiarEstadoProveedor(proveedor.id, !proveedor.activo);
        reemplazar(actualizado);
        toast.exito(actualizado.activo ? `${proveedor.nombre} activado` : `${proveedor.nombre} desactivado: no recibirá compras nuevas`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(false);
      setConfirmar(null);
    }
  };

  const columnas = [
    {
      clave: 'nombre',
      titulo: 'Proveedor',
      principal: true,
      render: (p) => (
        <span className="proveedores-page__nombre">
          <strong>{p.nombre}</strong>
          <small>NIT {p.nit}{p.contacto ? ` · ${p.contacto}` : ''}</small>
        </span>
      )
    },
    { clave: 'telefono', titulo: 'Teléfono', ocultarEnMovil: true, render: (p) => p.telefono || '—' },
    { clave: 'diasCredito', titulo: 'Crédito', ocultarEnMovil: true, render: (p) => (p.diasCredito ? `${p.diasCredito} días` : 'Contado') },
    { clave: 'totalCompras', titulo: 'Compras', alinear: 'centro', ocultarEnMovil: true, render: (p) => <span className="tabular">{formatoNumero(p.totalCompras)}</span> },
    {
      clave: 'saldoPendiente',
      titulo: 'Le debemos',
      alinear: 'derecha',
      render: (p) => (p.saldoPendiente > 0
        ? <strong className="tabular proveedores-page__deuda">{formatoMoneda(p.saldoPendiente)}</strong>
        : <span className="proveedores-page__muted">—</span>)
    },
    { clave: 'activo', titulo: 'Estado', render: (p) => <Badge variante={p.activo ? 'success' : 'neutral'} punto>{p.activo ? 'Activo' : 'Inactivo'}</Badge> },
    {
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (p) => (
        <span className="proveedores-page__acciones" onClick={(e) => e.stopPropagation()}>
          {puede.editar && (
            <>
              <Button variante="ghost" tamano="sm" icono="edit" soloIcono title="Editar" aria-label={`Editar ${p.nombre}`} onClick={() => abrirModal(p)} />
              <Button
                variante="ghost"
                tamano="sm"
                icono={p.activo ? 'eye-off' : 'eye'}
                soloIcono
                title={p.activo ? 'Desactivar' : 'Activar'}
                aria-label={`${p.activo ? 'Desactivar' : 'Activar'} ${p.nombre}`}
                onClick={() => setConfirmar({ accion: 'estado', proveedor: p })}
              />
            </>
          )}
          {puede.eliminar && (
            <Button
              variante="ghost"
              tamano="sm"
              icono="trash"
              soloIcono
              disabled={p.totalCompras > 0}
              title={p.totalCompras > 0 ? 'Tiene compras: desactívalo en lugar de eliminarlo' : 'Eliminar'}
              aria-label={`Eliminar ${p.nombre}`}
              onClick={() => setConfirmar({ accion: 'eliminar', proveedor: p })}
            />
          )}
        </span>
      )
    }
  ];

  const hayFiltros = filtros.q || filtros.estado;
  const objetivo = confirmar?.proveedor;

  return (
    <div className="proveedores-page">
      <PageHeader
        titulo="Proveedores"
        descripcion="A quién le compras los repuestos y cuánto les debes"
        acciones={(
          <>
            {puede.comprar && <Button variante="secondary" icono="truck" onClick={() => navegar('/compras/nueva')}>Nueva compra</Button>}
            {puede.crear && <Button icono="plus" onClick={() => abrirModal()}>Nuevo proveedor</Button>}
          </>
        )}
      />

      <div className="proveedores-page__filtros">
        <SearchBar placeholder="Nombre, NIT o asesor" onBuscar={buscar} />
        <SegmentedControl
          etiqueta="Estado"
          valor={filtros.estado}
          onCambiar={(estado) => setFiltros((f) => ({ ...f, estado, page: 1 }))}
          opciones={[
            { valor: '', etiqueta: 'Todos' },
            { valor: 'activos', etiqueta: 'Activos' },
            { valor: 'con_deuda', etiqueta: 'Con deuda' },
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
        onFilaClick={(p) => navegar(`/compras/proveedores/${p.id}`)}
        vacio={hayFiltros
          ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ningún proveedor coincide con la búsqueda o el filtro' }
          : {
            icono: 'truck',
            titulo: 'Aún no hay proveedores',
            descripcion: 'Crea el primero para empezar a registrar compras',
            accion: puede.crear && <Button icono="plus" onClick={() => abrirModal()}>Nuevo proveedor</Button>
          }}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />

      <ProveedorModal
        key={modal.apertura}
        abierto={modal.abierto}
        proveedor={modal.proveedor}
        onClose={() => setModal((m) => ({ ...m, abierto: false }))}
        onGuardado={() => {
          setModal((m) => ({ ...m, abierto: false }));
          recargar();
        }}
      />

      <ConfirmDialog
        abierto={Boolean(confirmar)}
        titulo={confirmar?.accion === 'eliminar'
          ? `¿Eliminar a ${objetivo?.nombre}?`
          : `¿${objetivo?.activo ? 'Desactivar' : 'Activar'} a ${objetivo?.nombre}?`}
        mensaje={confirmar?.accion === 'eliminar'
          ? 'Esta acción no se puede deshacer.'
          : objetivo?.activo ? 'No podrás registrarle compras nuevas. Sus compras y cuentas siguen igual.' : 'Podrás volver a registrarle compras.'}
        textoConfirmar={confirmar?.accion === 'eliminar' ? 'Sí, eliminar' : objetivo?.activo ? 'Sí, desactivar' : 'Sí, activar'}
        variante={confirmar?.accion === 'eliminar' ? 'danger' : objetivo?.activo ? 'warning' : 'primary'}
        cargando={procesando}
        onConfirm={ejecutar}
        onCancel={() => setConfirmar(null)}
      />
    </div>
  );
}

export default ProveedoresPage;
