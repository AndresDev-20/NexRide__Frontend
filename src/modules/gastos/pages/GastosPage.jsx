import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import Card from '../../../components/Card/Card';
import Badge from '../../../components/Badge/Badge';
import Icon from '../../../components/Icon/Icon';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Select from '../../../components/Select/Select';
import StatCard from '../../../components/StatCard/StatCard';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import CheckExito from '../../../components/CheckExito/CheckExito';
import SemaforoCuenta from '../../compras/components/SemaforoCuenta/SemaforoCuenta';
import AlertaVencimientos from '../components/AlertaVencimientos/AlertaVencimientos';
import CalendarioGastos from '../components/CalendarioGastos/CalendarioGastos';
import GastosPorCategoria from '../components/GastosPorCategoria/GastosPorCategoria';
import GastoModal from '../components/GastoModal/GastoModal';
import PagoGastoModal from '../components/PagoGastoModal/PagoGastoModal';
import { listarGastos, obtenerResumenGastos, listarCategoriasGasto } from '../services/gastos.service';
import { usePagoGasto } from '../hooks/usePagoGasto';
import { useListado } from '../../../hooks/useListado';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import { formatearFecha, hoyBogota } from '../../../utils/fechas';
import { cx } from '../../../utils/clases';
import { nombreDelMes, rangoDelMes, sumarMeses } from '../utils/calendario';
import './GastosPage.css';

// Filtros del listado → parámetros de la API
const FILTROS = {
  abiertos: { estado: 'abiertos' },
  vencido: { estado: 'vencido' },
  proximos: { proximos: 7 },
  pagado: { estado: 'pagado' },
  anulado: { estado: 'anulado' },
  todos: {}
};
const ESTADO_PAGADO = { pagado: { variante: 'success', texto: 'Pagado' }, anulado: { variante: 'neutral', texto: 'Anulado' } };

/**
 * Gastos del negocio.
 * - Aviso de los vencidos y de los que vencen en 3 días, con el botón para pagar.
 * - Tarjetas (por pagar, vencido, vence en 7 días, pagado este mes): al tocarlas se filtra.
 * - Dos vistas: lista (filtros, búsqueda, categoría) y calendario de vencimientos del mes.
 * - Dona por categoría del mes o del año.
 * Se puede llegar filtrado: /gastos?filtro=vencido
 */
function GastosPage() {
  const navegar = useNavigate();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = { crear: tienePermiso(PERMISOS.GASTOS_CREAR), pagar: tienePermiso(PERMISOS.GASTOS_PAGAR) };
  const [parametros] = useSearchParams();
  const filtroInicial = FILTROS[parametros.get('filtro')] ? parametros.get('filtro') : 'abiertos';

  const [vista, setVista] = useState('lista');
  const [filtros, setFiltros] = useState({ filtro: filtroInicial, categoriaId: '', q: '', page: 1 });
  const [mes, setMes] = useState(hoyBogota().slice(0, 7));
  const [version, setVersion] = useState(0);
  const [resumen, setResumen] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [calendario, setCalendario] = useState({ clave: null, gastos: [], error: null });
  const [registro, setRegistro] = useState({ abierto: false, apertura: 0 });

  const servicio = useCallback(({ filtro, ...resto }) => listarGastos({ ...resto, ...FILTROS[filtro] }), []);
  const { datos, meta, cargando, error, recargar } = useListado(servicio, filtros);

  useEffect(() => {
    let vigente = true;
    obtenerResumenGastos().then((r) => vigente && setResumen(r)).catch(() => {});
    return () => {
      vigente = false;
    };
  }, [version]);

  useEffect(() => {
    let vigente = true;
    listarCategoriasGasto().then((lista) => vigente && setCategorias(lista)).catch(() => {});
    return () => {
      vigente = false;
    };
  }, []);

  // Calendario: los que vencen en el mes escogido (sin los anulados)
  const claveCalendario = `${mes}-${version}`;
  useEffect(() => {
    if (vista !== 'calendario') return undefined;
    let vigente = true;
    const { desde, hasta } = rangoDelMes(mes);
    listarGastos({ venceDesde: desde, venceHasta: hasta, limit: 100 })
      .then(({ datos: lista }) => vigente && setCalendario({ clave: claveCalendario, gastos: lista.filter((g) => g.estado !== 'anulado'), error: null }))
      .catch((err) => vigente && setCalendario({ clave: claveCalendario, gastos: [], error: err }));
    return () => {
      vigente = false;
    };
  }, [vista, mes, claveCalendario]);

  // Después de registrar o pagar: el listado, el resumen, el aviso, el calendario y la dona
  const refrescar = () => {
    setVersion((v) => v + 1);
    recargar();
  };
  const pago = usePagoGasto({ onPagado: refrescar });

  const verFiltro = (filtro) => {
    setVista('lista');
    setFiltros((f) => ({ ...f, filtro, page: 1 }));
  };
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);
  const cambiarMes = (n) => setMes((m) => (n === 0 ? hoyBogota().slice(0, 7) : sumarMeses(m, n)));

  const abierto = (g) => ['pendiente', 'vencido'].includes(g.estado);
  const columnas = [
    {
      clave: 'gasto',
      titulo: 'Gasto',
      principal: true,
      render: (g) => (
        <span className="gastos__nombre">
          <strong>
            {g.descripcion}
            {(g.recurrente || g.gastoOrigenId) && <Icon nombre="refresh" tamano={14} titulo="Se repite cada mes" className="gastos__recurrente" />}
          </strong>
          <small>{g.categoria?.nombre}{g.periodo ? ` · ${nombreDelMes(g.periodo)}` : ''}{g.beneficiario ? ` · ${g.beneficiario}` : ''}</small>
        </span>
      )
    },
    {
      clave: 'vence',
      titulo: 'Vence',
      render: (g) => (
        <span className="gastos__vence">
          {ESTADO_PAGADO[g.estado]
            ? <Badge variante={ESTADO_PAGADO[g.estado].variante} punto>{ESTADO_PAGADO[g.estado].texto}</Badge>
            : <SemaforoCuenta cuenta={g} />}
          <small>{g.estado === 'pagado' ? `Pagado el ${formatearFecha(g.fechaPago)}` : formatearFecha(g.fechaVencimiento)}</small>
        </span>
      )
    },
    {
      clave: 'monto',
      titulo: 'Monto',
      alinear: 'derecha',
      render: (g) => <strong className={cx('tabular', g.estado === 'anulado' && 'gastos__tachado')}>{formatoMoneda(g.monto)}</strong>
    },
    ...(puede.pagar ? [{
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (g) => abierto(g) && (
        <Button
          tamano="sm"
          icono="wallet"
          onClick={(e) => {
            e.stopPropagation();
            pago.abrir(g);
          }}
        >
          Pagar
        </Button>
      )
    }] : [])
  ];

  const tarjeta = (filtro, contenido) => (
    <button
      type="button"
      className={cx('gastos__tarjeta', vista === 'lista' && filtros.filtro === filtro && 'gastos__tarjeta--activa')}
      onClick={() => verFiltro(filtro)}
      aria-pressed={vista === 'lista' && filtros.filtro === filtro}
    >
      {contenido}
    </button>
  );

  const sinFiltro = filtros.filtro === 'abiertos' && !filtros.q && !filtros.categoriaId;

  return (
    <div className="gastos">
      <PageHeader
        titulo="Gastos"
        descripcion="Arriendo, servicios, nómina y todo lo que cuesta mantener el negocio"
        acciones={(
          <>
            <Button variante="secondary" icono="folder" onClick={() => navegar('/gastos/categorias')}>Categorías</Button>
            {puede.crear && <Button icono="plus" onClick={() => setRegistro((r) => ({ abierto: true, apertura: r.apertura + 1 }))}>Registrar gasto</Button>}
          </>
        )}
      />

      <AlertaVencimientos version={version} onPagar={puede.pagar ? pago.abrir : undefined} onVerTodos={() => verFiltro('vencido')} />

      <section className="gastos__resumen" aria-label="Resumen">
        {tarjeta('abiertos', (
          <StatCard titulo={`Por pagar · ${formatoNumero(resumen?.abiertos ?? 0)}`} valor={resumen?.porPagar ?? 0} formato="moneda" icono="wallet" cargando={!resumen} />
        ))}
        {tarjeta('vencido', (
          <StatCard titulo={`Vencido · ${formatoNumero(resumen?.vencidos ?? 0)}`} valor={resumen?.vencido ?? 0} formato="moneda" icono="alert-circle" color="danger" cargando={!resumen} />
        ))}
        {tarjeta('proximos', (
          <StatCard titulo={`Vence en ${resumen?.diasPorVencer ?? 7} días · ${formatoNumero(resumen?.porVencerCuenta ?? 0)}`} valor={resumen?.porVencer ?? 0} formato="moneda" icono="clock" color="warning" cargando={!resumen} />
        ))}
        {tarjeta('pagado', (
          <StatCard titulo={`Pagado este mes · ${formatoNumero(resumen?.pagadosMes ?? 0)}`} valor={resumen?.pagadoMes ?? 0} formato="moneda" icono="check-circle" color="success" cargando={!resumen} />
        ))}
      </section>

      <div className="gastos__cuerpo">
        <Card className="gastos__principal">
          <div className="gastos__vistas">
            <SegmentedControl
              etiqueta="Vista"
              valor={vista}
              onCambiar={setVista}
              opciones={[{ valor: 'lista', etiqueta: 'Lista', icono: 'receipt' }, { valor: 'calendario', etiqueta: 'Vencimientos', icono: 'clock' }]}
            />
            {resumen?.recurrentes > 0 && <span className="gastos__recurrentes"><Icon nombre="refresh" tamano={14} /> {formatoNumero(resumen.recurrentes)} gasto(s) se repiten cada mes</span>}
          </div>

          {vista === 'lista' ? (
            <>
              <div className="gastos__filtros">
                <SearchBar placeholder="Descripción o a quién se le paga" onBuscar={buscar} />
                <Select
                  etiqueta="Categoría"
                  placeholder="Todas las categorías"
                  value={filtros.categoriaId}
                  onChange={(e) => setFiltros((f) => ({ ...f, categoriaId: e.target.value, page: 1 }))}
                  opciones={categorias.map((c) => ({ valor: String(c.id), etiqueta: c.nombre }))}
                />
              </div>
              <SegmentedControl
                etiqueta="Ver"
                valor={filtros.filtro}
                onCambiar={verFiltro}
                className="gastos__estados"
                opciones={[
                  { valor: 'abiertos', etiqueta: 'Por pagar' },
                  { valor: 'vencido', etiqueta: 'Vencidos', contador: resumen?.vencidos || undefined },
                  { valor: 'proximos', etiqueta: 'Vencen pronto', contador: resumen?.porVencerCuenta || undefined },
                  { valor: 'pagado', etiqueta: 'Pagados' },
                  { valor: 'anulado', etiqueta: 'Anulados' },
                  { valor: 'todos', etiqueta: 'Todos' }
                ]}
              />
              <Table
                columnas={columnas}
                datos={datos}
                cargando={cargando}
                error={error}
                onReintentar={recargar}
                onFilaClick={(g) => navegar(`/gastos/${g.id}`)}
                vacio={sinFiltro
                  ? { icono: 'check-circle', titulo: 'No hay gastos por pagar', descripcion: 'Registra el arriendo, los servicios y lo demás para no olvidar ningún pago' }
                  : { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ningún gasto coincide con el filtro' }}
              />
              <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />
            </>
          ) : (
            <CalendarioGastos
              mes={mes}
              gastos={calendario.gastos}
              cargando={calendario.clave !== claveCalendario}
              error={calendario.error}
              onReintentar={refrescar}
              onCambiarMes={cambiarMes}
              onVer={(g) => navegar(`/gastos/${g.id}`)}
            />
          )}
        </Card>

        <aside className="gastos__lateral">
          <GastosPorCategoria version={version} />
        </aside>
      </div>

      <GastoModal
        key={registro.apertura}
        abierto={registro.abierto}
        onClose={() => setRegistro((r) => ({ ...r, abierto: false }))}
        onGuardado={(gasto, mensaje) => {
          setRegistro((r) => ({ ...r, abierto: false }));
          toast.exito(gasto.descripcion, { titulo: mensaje });
          refrescar();
        }}
      />
      <PagoGastoModal key={`pago-${pago.modal.apertura}`} {...pago.modal} />
      <CheckExito {...pago.check} />
    </div>
  );
}

export default GastosPage;
