import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Input from '../../../components/Input/Input';
import Select from '../../../components/Select/Select';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import StatCard from '../../../components/StatCard/StatCard';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import RecibirCobroModal from '../components/RecibirCobroModal/RecibirCobroModal';
import { listarCobros, listarFinancieras, deshacerCobro } from '../services/financieras.service';
import { useListado } from '../../../hooks/useListado';
import { usePermiso } from '../../../hooks/usePermiso';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import { formatearFecha, hoyBogota } from '../../../utils/fechas';
import './CobrosFinancierasPage.css';

const ESTADOS = {
  pendiente: { etiqueta: 'Pendiente', variante: 'warning' },
  recibido: { etiqueta: 'Pagado', variante: 'success' },
  anulado: { etiqueta: 'Anulado', variante: 'neutral' }
};

/**
 * Cobros a financieras: lo que pusieron las financieras en cada venta y si ya lo pagaron.
 * - Tarjetas con lo pendiente y lo ya recibido (de la financiera filtrada o de todas).
 * - Filtros: estado, financiera, fechas de la venta y búsqueda (venta, cliente, aprobación).
 * - "Registrar pago" cuando la financiera consigna (con lo que realmente llegó) y "Deshacer" si
 *   se marcó por error.
 * Se puede llegar filtrado: /financieras/cobros?financieraId=2&estado=recibido
 */
function CobrosFinancierasPage() {
  const navegar = useNavigate();
  const toast = useToast();
  const puedeCobrar = usePermiso(PERMISOS.FINANCIERAS_COBROS);
  const [parametros] = useSearchParams();
  const hoy = hoyBogota();

  const [filtros, setFiltros] = useState({
    estado: ESTADOS[parametros.get('estado')] ? parametros.get('estado') : 'pendiente',
    financieraId: parametros.get('financieraId') ?? '',
    desde: '',
    hasta: '',
    q: '',
    page: 1
  });
  const [financieras, setFinancieras] = useState([]);
  const [recibir, setRecibir] = useState({ abierto: false, cobro: null, apertura: 0 });
  const [deshacer, setDeshacer] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const servicio = useCallback(({ estado, ...resto }) => listarCobros({ ...resto, estado: estado === 'todos' ? '' : estado }), []);
  const { datos, meta, cargando, error, recargar, reemplazar } = useListado(servicio, filtros);
  const cambiar = (cambios) => setFiltros((f) => ({ ...f, ...cambios, page: 1 }));
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);

  useEffect(() => {
    listarFinancieras({ limit: 100 }).then(({ datos: lista }) => setFinancieras(lista)).catch(() => {});
  }, []);

  const confirmarDeshacer = async () => {
    setProcesando(true);
    try {
      await deshacerCobro(deshacer.id);
      toast.exito(`El cobro de la venta ${deshacer.venta.numero} volvió a pendiente`);
      recargar();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(false);
      setDeshacer(null);
    }
  };

  const columnas = [
    {
      clave: 'venta',
      titulo: 'Venta',
      principal: true,
      render: (c) => (
        <span className="cobros-fin__venta">
          <strong>{c.venta.numero}</strong>
          <small>{formatearFecha(c.venta.fecha)}{c.aprobacion ? ` · Aprob. ${c.aprobacion}` : ''}</small>
        </span>
      )
    },
    { clave: 'cliente', titulo: 'Cliente', render: (c) => c.venta.cliente?.nombre },
    { clave: 'financiera', titulo: 'Financiera', ocultarEnMovil: Boolean(filtros.financieraId), render: (c) => c.financiera.nombre },
    {
      clave: 'valorFinanciado',
      titulo: 'Financiado',
      alinear: 'derecha',
      render: (c) => (
        <span className="cobros-fin__valor">
          <strong className="tabular">{formatoMoneda(c.valorFinanciado)}</strong>
          {c.estadoCobro === 'recibido' && c.valorRecibido !== c.valorFinanciado && (
            <small className="tabular">Llegó {formatoMoneda(c.valorRecibido)}</small>
          )}
        </span>
      )
    },
    {
      clave: 'estadoCobro',
      titulo: 'Estado',
      render: (c) => (
        <span className="cobros-fin__estado">
          <Badge variante={ESTADOS[c.estadoCobro].variante} punto>{ESTADOS[c.estadoCobro].etiqueta}</Badge>
          {c.estadoCobro === 'recibido' && <small>{formatearFecha(c.recibidoEn)}</small>}
        </span>
      )
    },
    {
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (c) => puedeCobrar && (
        <span className="cobros-fin__acciones" onClick={(e) => e.stopPropagation()}>
          {c.estadoCobro === 'pendiente' && (
            <Button tamano="sm" icono="check" onClick={() => setRecibir((r) => ({ abierto: true, cobro: c, apertura: r.apertura + 1 }))}>Registrar pago</Button>
          )}
          {c.estadoCobro === 'recibido' && (
            <Button variante="ghost" tamano="sm" icono="refresh" onClick={() => setDeshacer(c)}>Deshacer</Button>
          )}
        </span>
      )
    }
  ];

  const totales = meta?.totales;
  const hayFiltros = filtros.q || filtros.desde || filtros.hasta || filtros.estado !== 'pendiente';
  const financieraFiltrada = financieras.find((f) => String(f.id) === String(filtros.financieraId));

  return (
    <div className="cobros-fin">
      <PageHeader
        titulo="Cobros a financieras"
        descripcion="Lo que las financieras deben por las ventas que financiaron"
        acciones={<Button variante="secondary" icono="bank" onClick={() => navegar('/financieras')}>Financieras</Button>}
      />

      <section className="cobros-fin__resumen" aria-label="Resumen">
        <StatCard
          titulo={`${financieraFiltrada ? `${financieraFiltrada.nombre} debe` : 'Nos deben'} · ${formatoNumero(totales?.ventasPendientes ?? 0)} venta(s)`}
          valor={totales?.pendiente ?? 0}
          formato="moneda"
          icono="bank"
          color="warning"
          cargando={!totales}
        />
        <StatCard titulo="Ya pagaron" valor={totales?.recibido ?? 0} formato="moneda" icono="check-circle" color="success" cargando={!totales} />
      </section>

      <div className="cobros-fin__filtros">
        <SegmentedControl
          etiqueta="Estado"
          valor={filtros.estado}
          onCambiar={(estado) => cambiar({ estado })}
          opciones={[
            { valor: 'pendiente', etiqueta: 'Pendientes' },
            { valor: 'recibido', etiqueta: 'Pagados' },
            { valor: 'anulado', etiqueta: 'Anulados' },
            { valor: 'todos', etiqueta: 'Todos' }
          ]}
        />
        <div className="cobros-fin__campos">
          <SearchBar placeholder="Venta, cliente o aprobación" onBuscar={buscar} />
          <Select
            etiqueta="Financiera"
            className="cobros-fin__financiera"
            placeholder="Todas"
            value={filtros.financieraId}
            onChange={(e) => cambiar({ financieraId: e.target.value })}
            opciones={financieras.map((f) => ({ valor: String(f.id), etiqueta: f.nombre }))}
          />
          <Input etiqueta="Vendidas desde" type="date" max={filtros.hasta || hoy} value={filtros.desde} onChange={(e) => cambiar({ desde: e.target.value })} />
          <Input etiqueta="Hasta" type="date" min={filtros.desde || undefined} max={hoy} value={filtros.hasta} onChange={(e) => cambiar({ hasta: e.target.value })} />
        </div>
      </div>

      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={(c) => navegar(`/ventas/${c.venta.id}`)}
        vacio={hayFiltros
          ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ningún cobro coincide con los filtros' }
          : { icono: 'check-circle', titulo: 'Nadie nos debe', descripcion: 'Las ventas por financiera que falten por pagar aparecen aquí' }}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />

      <RecibirCobroModal
        key={recibir.apertura}
        abierto={recibir.abierto}
        cobro={recibir.cobro}
        onClose={() => setRecibir((r) => ({ ...r, abierto: false }))}
        onGuardado={(actualizado) => {
          setRecibir((r) => ({ ...r, abierto: false }));
          if (filtros.estado === 'pendiente') recargar();
          else reemplazar(actualizado);
        }}
      />

      <ConfirmDialog
        abierto={Boolean(deshacer)}
        titulo={`¿Deshacer el pago de la venta ${deshacer?.venta.numero}?`}
        mensaje="El cobro vuelve a quedar pendiente. Úsalo solo si lo marcaste por error."
        textoConfirmar="Sí, deshacer"
        variante="warning"
        cargando={procesando}
        onConfirm={confirmarDeshacer}
        onCancel={() => setDeshacer(null)}
      />
    </div>
  );
}

export default CobrosFinancierasPage;
