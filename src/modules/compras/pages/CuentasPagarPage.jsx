import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import StatCard from '../../../components/StatCard/StatCard';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import SemaforoCuenta from '../components/SemaforoCuenta/SemaforoCuenta';
import ProgresoPago from '../components/ProgresoPago/ProgresoPago';
import PagoModal from '../components/PagoModal/PagoModal';
import { listarCuentasPagar, obtenerResumenCuentas } from '../services/cuentasPagar.service';
import { useListado } from '../../../hooks/useListado';
import { usePermiso } from '../../../hooks/usePermiso';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import { formatearFecha } from '../../../utils/fechas';
import { cx } from '../../../utils/clases';
import './CuentasPagarPage.css';

// Cada vista del filtro se traduce a los parámetros de la API
const VISTAS = {
  abiertas: { estado: 'abiertas' },
  vencidas: { vencidas: 'true' },
  por_vencer: { porVencer: '7' },
  pagadas: { estado: 'pagada' },
  todas: {}
};

/**
 * Cuentas por pagar: tarjetas con lo que se debe, lo vencido y lo que vence esta semana
 * (al tocarlas se filtra), listado con semáforo y botón para registrar un pago.
 * Se puede llegar filtrado: /compras/cuentas-por-pagar?vista=vencidas
 */
function CuentasPagarPage() {
  const navegar = useNavigate();
  const puedeAbonar = usePermiso(PERMISOS.CUENTAS_PAGAR_ABONAR);
  const [parametros] = useSearchParams();
  const vistaInicial = VISTAS[parametros.get('vista')] ? parametros.get('vista') : 'abiertas';

  const [filtros, setFiltros] = useState({ vista: vistaInicial, q: '', page: 1 });
  const [resumen, setResumen] = useState(null);
  const [pago, setPago] = useState({ abierto: false, cuenta: null, apertura: 0 });

  const servicio = useCallback(({ vista, ...resto }) => listarCuentasPagar({ ...resto, ...VISTAS[vista] }), []);
  const { datos, meta, cargando, error, recargar } = useListado(servicio, filtros);

  // El resumen se vuelve a pedir cuando cambia el listado (por ejemplo después de un pago)
  useEffect(() => {
    let vigente = true;
    obtenerResumenCuentas().then((r) => vigente && setResumen(r)).catch(() => {});
    return () => {
      vigente = false;
    };
  }, [datos]);

  const verVista = (vista) => setFiltros((f) => ({ ...f, vista, page: 1 }));
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);

  const columnas = [
    {
      clave: 'proveedor',
      titulo: 'Proveedor',
      principal: true,
      render: (c) => (
        <span className="cuentas-pagar__proveedor">
          <strong>{c.proveedor?.nombre}</strong>
          <small>{c.compra?.numero}{c.compra?.facturaProveedor ? ` · Factura ${c.compra.facturaProveedor}` : ''}</small>
        </span>
      )
    },
    { clave: 'fechaVencimiento', titulo: 'Vence', render: (c) => formatearFecha(c.fechaVencimiento) },
    { clave: 'semaforo', titulo: 'Estado', render: (c) => <SemaforoCuenta cuenta={c} /> },
    {
      clave: 'progreso',
      titulo: 'Pagado',
      ocultarEnMovil: true,
      render: (c) => <span className="cuentas-pagar__progreso"><ProgresoPago total={c.total} saldo={c.saldo} compacto /></span>
    },
    { clave: 'total', titulo: 'Total', alinear: 'derecha', ocultarEnMovil: true, render: (c) => <span className="tabular">{formatoMoneda(c.total)}</span> },
    { clave: 'saldo', titulo: 'Saldo', alinear: 'derecha', render: (c) => <strong className="tabular">{formatoMoneda(c.saldo)}</strong> },
    ...(puedeAbonar ? [{
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (c) => ['pendiente', 'parcial'].includes(c.estado) && (
        <Button
          tamano="sm"
          icono="wallet"
          onClick={(e) => {
            e.stopPropagation();
            setPago((p) => ({ abierto: true, cuenta: c, apertura: p.apertura + 1 }));
          }}
        >
          Pagar
        </Button>
      )
    }] : [])
  ];

  // Tarjeta que filtra al tocarla
  const tarjeta = (vista, contenido) => (
    <button
      type="button"
      className={cx('cuentas-pagar__tarjeta', filtros.vista === vista && 'cuentas-pagar__tarjeta--activa')}
      onClick={() => verVista(vista)}
      aria-pressed={filtros.vista === vista}
    >
      {contenido}
    </button>
  );

  return (
    <div className="cuentas-pagar">
      <PageHeader titulo="Cuentas por pagar" descripcion="Lo que se les debe a los proveedores por compras a crédito" />

      <section className="cuentas-pagar__resumen" aria-label="Resumen">
        {tarjeta('abiertas', (
          <StatCard titulo={`Por pagar · ${formatoNumero(resumen?.cuentasAbiertas ?? 0)} cuenta(s)`} valor={resumen?.porPagar ?? 0} formato="moneda" icono="wallet" cargando={!resumen} />
        ))}
        {tarjeta('vencidas', (
          <StatCard titulo={`Vencido · ${formatoNumero(resumen?.cuentasVencidas ?? 0)}`} valor={resumen?.vencido ?? 0} formato="moneda" icono="alert-circle" color="danger" cargando={!resumen} />
        ))}
        {tarjeta('por_vencer', (
          <StatCard titulo={`Vence en ${resumen?.diasPorVencer ?? 7} días · ${formatoNumero(resumen?.cuentasPorVencer ?? 0)}`} valor={resumen?.porVencer ?? 0} formato="moneda" icono="clock" color="warning" cargando={!resumen} />
        ))}
      </section>

      <div className="cuentas-pagar__filtros">
        <SearchBar placeholder="Proveedor, número de compra o factura" onBuscar={buscar} />
        <SegmentedControl
          etiqueta="Ver"
          valor={filtros.vista}
          onCambiar={verVista}
          opciones={[
            { valor: 'abiertas', etiqueta: 'Abiertas' },
            { valor: 'vencidas', etiqueta: 'Vencidas', contador: resumen?.cuentasVencidas || undefined },
            { valor: 'por_vencer', etiqueta: 'Por vencer', contador: resumen?.cuentasPorVencer || undefined },
            { valor: 'pagadas', etiqueta: 'Pagadas' },
            { valor: 'todas', etiqueta: 'Todas' }
          ]}
        />
      </div>

      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={(c) => navegar(`/compras/cuentas-por-pagar/${c.id}`)}
        vacio={filtros.vista === 'abiertas' && !filtros.q
          ? { icono: 'check-circle', titulo: 'No se le debe nada a nadie', descripcion: 'Las compras a crédito aparecen aquí hasta que se pagan' }
          : { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ninguna cuenta coincide con el filtro' }}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />

      <PagoModal
        key={pago.apertura}
        abierto={pago.abierto}
        cuenta={pago.cuenta}
        onClose={() => setPago((p) => ({ ...p, abierto: false }))}
        onPagado={() => {
          setPago((p) => ({ ...p, abierto: false }));
          recargar();
        }}
      />
    </div>
  );
}

export default CuentasPagarPage;
