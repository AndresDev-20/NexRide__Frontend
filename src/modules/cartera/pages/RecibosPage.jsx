import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Input from '../../../components/Input/Input';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Pagination from '../../../components/Pagination/Pagination';
import TablaRecibos from '../components/TablaRecibos/TablaRecibos';
import ReciboDetalleModal from '../components/ReciboDetalleModal/ReciboDetalleModal';
import { listarRecibos } from '../services/cartera.service';
import { useListado } from '../../../hooks/useListado';
import { hoyBogota } from '../../../utils/fechas';
import './RecibosPage.css';

/**
 * Recibos de abono de todos los clientes: búsqueda por número o cliente, filtro por estado y
 * por fechas. Al tocar uno se ve, se imprime o se anula.
 * Se puede llegar filtrado: /cartera/recibos?periodo=hoy o ?clienteId=5
 */
function RecibosPage() {
  const [parametros] = useSearchParams();
  const hoy = hoyBogota();
  const deHoy = parametros.get('periodo') === 'hoy';

  const [filtros, setFiltros] = useState({
    q: '',
    estado: '',
    desde: deHoy ? hoy : '',
    hasta: deHoy ? hoy : '',
    clienteId: parametros.get('clienteId') ?? '',
    page: 1
  });
  const [abierto, setAbierto] = useState(null);

  const { datos, meta, cargando, error, recargar } = useListado(listarRecibos, filtros);
  const cambiar = (cambios) => setFiltros((f) => ({ ...f, ...cambios, page: 1 }));
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);
  const conFiltro = filtros.q || filtros.estado || filtros.desde || filtros.hasta || filtros.clienteId;

  return (
    <div className="recibos">
      <PageHeader titulo="Recibos de abono" descripcion="Cada abono de un cliente queda con su recibo" volverA="/cartera" />

      <div className="recibos__filtros">
        <SearchBar placeholder="Número de recibo, cliente o documento" onBuscar={buscar} />
        <SegmentedControl
          etiqueta="Estado"
          valor={filtros.estado}
          onCambiar={(estado) => cambiar({ estado })}
          opciones={[{ valor: '', etiqueta: 'Todos' }, { valor: 'activo', etiqueta: 'Activos' }, { valor: 'anulado', etiqueta: 'Anulados' }]}
        />
        <div className="recibos__fechas">
          <Input etiqueta="Desde" type="date" max={filtros.hasta || hoy} value={filtros.desde} onChange={(e) => cambiar({ desde: e.target.value })} />
          <Input etiqueta="Hasta" type="date" min={filtros.desde || undefined} max={hoy} value={filtros.hasta} onChange={(e) => cambiar({ hasta: e.target.value })} />
        </div>
      </div>

      <TablaRecibos
        recibos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onVer={(r) => setAbierto(r.numero)}
        vacio={conFiltro
          ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ningún recibo coincide con el filtro' }
          : undefined}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />

      <ReciboDetalleModal numero={abierto} onClose={() => setAbierto(null)} onAnulado={recargar} />
    </div>
  );
}

export default RecibosPage;
