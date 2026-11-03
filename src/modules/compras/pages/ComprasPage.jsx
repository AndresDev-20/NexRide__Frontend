import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import Select from '../../../components/Select/Select';
import Input from '../../../components/Input/Input';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import Badge from '../../../components/Badge/Badge';
import SemaforoCuenta from '../components/SemaforoCuenta/SemaforoCuenta';
import { listarCompras } from '../services/compras.service';
import { listarProveedores } from '../services/proveedores.service';
import { useListado } from '../../../hooks/useListado';
import { useAuth } from '../../../hooks/useAuth';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda } from '../../../utils/formatoMoneda';
import { formatearFecha } from '../../../utils/fechas';
import './ComprasPage.css';

const FILTROS_INICIALES = { q: '', proveedorId: '', tipo: '', estado: '', desde: '', hasta: '', page: 1 };

/**
 * Listado de compras: búsqueda (número, factura o proveedor), filtros por proveedor, tipo,
 * estado y fechas. Cada compra a crédito muestra el semáforo de su cuenta por pagar.
 */
function ComprasPage() {
  const navegar = useNavigate();
  const { tienePermiso } = useAuth();
  const puede = {
    crear: tienePermiso(PERMISOS.COMPRAS_CREAR),
    proveedores: tienePermiso(PERMISOS.PROVEEDORES_VER)
  };

  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [proveedores, setProveedores] = useState([]);
  const { datos, meta, cargando, error, recargar } = useListado(listarCompras, filtros);

  useEffect(() => {
    if (!puede.proveedores) return;
    listarProveedores({ limit: 100 }).then((r) => setProveedores(r.datos)).catch(() => {});
  }, [puede.proveedores]);

  const filtrar = (cambios) => setFiltros((f) => ({ ...f, ...cambios, page: 1 }));
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);
  const hayFiltros = Object.entries(filtros).some(([clave, valor]) => clave !== 'page' && valor);

  const columnas = [
    {
      clave: 'numero',
      titulo: 'Compra',
      principal: true,
      render: (c) => (
        <span className="compras-page__numero">
          <strong>{c.numero}</strong>
          <small>{c.facturaProveedor ? `Factura ${c.facturaProveedor}` : 'Sin factura'}</small>
        </span>
      )
    },
    { clave: 'fecha', titulo: 'Fecha', render: (c) => formatearFecha(c.fecha) },
    { clave: 'proveedor', titulo: 'Proveedor', render: (c) => c.proveedor?.nombre },
    { clave: 'lineas', titulo: 'Productos', alinear: 'centro', ocultarEnMovil: true, render: (c) => <span className="tabular">{c.totalLineas}</span> },
    {
      clave: 'tipo',
      titulo: 'Pago',
      render: (c) => {
        if (c.estado === 'anulada') return <Badge variante="neutral">Anulada</Badge>;
        if (c.tipo === 'contado') return <Badge variante="info">Contado</Badge>;
        return <SemaforoCuenta cuenta={c.cuentaPorPagar} corto />;
      }
    },
    {
      clave: 'total',
      titulo: 'Total',
      alinear: 'derecha',
      render: (c) => <strong className={c.estado === 'anulada' ? 'tabular compras-page__anulada' : 'tabular'}>{formatoMoneda(c.total)}</strong>
    },
    { clave: 'usuario', titulo: 'Registró', ocultarEnMovil: true, render: (c) => c.usuario?.nombre || '—' }
  ];

  return (
    <div className="compras-page">
      <PageHeader
        titulo="Compras"
        descripcion="Mercancía que entra al almacén"
        acciones={puede.crear && <Button icono="plus" onClick={() => navegar('/compras/nueva')}>Nueva compra</Button>}
      />

      <div className="compras-page__filtros">
        <SearchBar placeholder="Número, factura o proveedor" onBuscar={buscar} className="compras-page__buscador" />
        {puede.proveedores && (
          <Select
            className="compras-page__select"
            aria-label="Filtrar por proveedor"
            value={filtros.proveedorId}
            onChange={(e) => filtrar({ proveedorId: e.target.value })}
            opciones={[{ valor: '', etiqueta: 'Todos los proveedores' }, ...proveedores.map((p) => ({ valor: String(p.id), etiqueta: p.nombre }))]}
          />
        )}
        <Select
            className="compras-page__select"
          aria-label="Filtrar por forma de pago"
          value={filtros.tipo}
          onChange={(e) => filtrar({ tipo: e.target.value })}
          opciones={[{ valor: '', etiqueta: 'Contado y crédito' }, { valor: 'contado', etiqueta: 'Contado' }, { valor: 'credito', etiqueta: 'Crédito' }]}
        />
        <Select
            className="compras-page__select"
          aria-label="Filtrar por estado"
          value={filtros.estado}
          onChange={(e) => filtrar({ estado: e.target.value })}
          opciones={[{ valor: '', etiqueta: 'Todas' }, { valor: 'registrada', etiqueta: 'Registradas' }, { valor: 'anulada', etiqueta: 'Anuladas' }]}
        />
        <Input etiqueta="Desde" type="date" value={filtros.desde} max={filtros.hasta || undefined} onChange={(e) => filtrar({ desde: e.target.value })} />
        <Input etiqueta="Hasta" type="date" value={filtros.hasta} min={filtros.desde || undefined} onChange={(e) => filtrar({ hasta: e.target.value })} />
      </div>

      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={(c) => navegar(`/compras/${c.id}`)}
        vacio={hayFiltros
          ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ninguna compra coincide con los filtros' }
          : {
            icono: 'truck',
            titulo: 'Aún no hay compras',
            descripcion: 'Cuando llegue mercancía, regístrala aquí y el stock se actualiza solo',
            accion: puede.crear && <Button icono="plus" onClick={() => navegar('/compras/nueva')}>Nueva compra</Button>
          }}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />
    </div>
  );
}

export default ComprasPage;
