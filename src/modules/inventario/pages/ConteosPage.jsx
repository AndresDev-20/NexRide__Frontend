import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Table from '../../../components/Table/Table';
import Badge from '../../../components/Badge/Badge';
import Pagination from '../../../components/Pagination/Pagination';
import NuevoConteoModal from '../components/NuevoConteoModal/NuevoConteoModal';
import { listarConteos, ESTADOS_CONTEO, textoAlcance } from '../services/conteos.service';
import { useListado } from '../../../hooks/useListado';
import { usePermiso } from '../../../hooks/usePermiso';
import { PERMISOS } from '../../../utils/permisos';
import { formatearFechaHora } from '../../../utils/fechas';
import { formatoNumero } from '../../../utils/formatoMoneda';
import './ConteosPage.css';

const FILTROS_ESTADO = [
  { valor: '', etiqueta: 'Todos' },
  { valor: 'abierto', etiqueta: 'Abiertos', icono: 'clipboard-check' },
  { valor: 'aplicado', etiqueta: 'Aplicados', icono: 'check-circle' },
  { valor: 'cancelado', etiqueta: 'Cancelados', icono: 'close' }
];

/**
 * Lista de conteos de inventario (toma física). Los abiertos salen primero.
 * Desde aquí se abre uno nuevo y se entra a contar.
 */
function ConteosPage() {
  const navegar = useNavigate();
  const puedeContar = usePermiso(PERMISOS.CONTEOS_CONTAR);
  const [filtros, setFiltros] = useState({ estado: '', q: '', page: 1 });
  const [nuevo, setNuevo] = useState(false);
  const { datos, meta, cargando, error, recargar } = useListado(listarConteos, filtros);

  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);
  const abrir = (conteo) => navegar(`/inventario/conteos/${conteo.id}`);

  const columnas = [
    {
      clave: 'numero',
      titulo: 'Conteo',
      principal: true,
      render: (c) => (
        <span className="conteos-page__conteo">
          <strong>{c.nombre}</strong>
          <small>{c.numero} · {textoAlcance(c)}</small>
        </span>
      )
    },
    { clave: 'estado', titulo: 'Estado', render: (c) => <Badge variante={ESTADOS_CONTEO[c.estado].variante} punto pulso={c.estado === 'abierto'}>{ESTADOS_CONTEO[c.estado].etiqueta}</Badge> },
    { clave: 'contados', titulo: 'Contados', alinear: 'derecha', render: (c) => formatoNumero(c.contados) },
    { clave: 'creador', titulo: 'Abierto por', ocultarEnMovil: true, render: (c) => <span className="conteos-page__quien">{c.creador?.nombre}<small>{formatearFechaHora(c.createdAt)}</small></span> },
    {
      clave: 'cierre',
      titulo: 'Cerrado',
      ocultarEnMovil: true,
      render: (c) => {
        if (c.estado === 'aplicado') return <span className="conteos-page__quien">{c.aplicador?.nombre}<small>{formatearFechaHora(c.aplicadoEn)}</small></span>;
        if (c.estado === 'cancelado') return <span className="conteos-page__quien">{c.cancelador?.nombre}<small>{formatearFechaHora(c.canceladoEn)}</small></span>;
        return '—';
      }
    },
    {
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (c) => (
        <Button tamano="sm" variante={c.estado === 'abierto' ? 'primary' : 'secondary'} icono={c.estado === 'abierto' ? 'scan' : 'eye'} onClick={(e) => {
          e.stopPropagation();
          abrir(c);
        }}>
          {c.estado === 'abierto' ? 'Contar' : 'Ver'}
        </Button>
      )
    }
  ];

  return (
    <div className="conteos-page">
      <PageHeader
        titulo="Conteos de inventario"
        descripcion="Cuenta lo que hay en el almacén y actualiza todas las cantidades de una vez"
        acciones={puedeContar && <Button icono="plus" onClick={() => setNuevo(true)}>Nuevo conteo</Button>}
      />

      <div className="conteos-page__filtros">
        <SegmentedControl etiqueta="Estado" opciones={FILTROS_ESTADO} valor={filtros.estado} onCambiar={(estado) => setFiltros((f) => ({ ...f, estado, page: 1 }))} />
        <SearchBar placeholder="Buscar por número o nombre" onBuscar={buscar} className="conteos-page__buscador" />
      </div>

      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={abrir}
        vacio={filtros.q || filtros.estado
          ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'No hay conteos con esos filtros' }
          : {
            icono: 'clipboard-check',
            titulo: 'Aún no hay conteos',
            descripcion: 'Abre un conteo, recorre el almacén escaneando los productos y al final aplica las cantidades',
            accion: puedeContar && <Button icono="plus" onClick={() => setNuevo(true)}>Nuevo conteo</Button>
          }}
      />

      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />

      {nuevo && <NuevoConteoModal abierto onClose={() => setNuevo(false)} onCreado={abrir} />}
    </div>
  );
}

export default ConteosPage;
