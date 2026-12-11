import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import EmptyState from '../../../components/EmptyState/EmptyState';
import Skeleton from '../../../components/Skeleton/Skeleton';
import AnularModal from '../../compras/components/AnularModal/AnularModal';
import { listarPedidos, cancelarPedido } from '../services/pedidos.service';
import { usePedidosCaja } from '../hooks/usePedidosCaja';
import { useListado } from '../../../hooks/useListado';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import { formatearFechaHora, haceCuanto } from '../../../utils/fechas';
import './PedidosPage.css';

const ESTADOS = {
  pendiente: { etiqueta: 'Por cobrar', variante: 'warning' },
  cobrado: { etiqueta: 'Cobrado', variante: 'success' },
  cancelado: { etiqueta: 'Cancelado', variante: 'neutral' }
};

// La cola se actualiza sola mientras se mira
const REFRESCO = 15000;

/**
 * Historial de pedidos a caja (todos los estados; se actualiza solo).
 * - Cajero (pedidos.cobrar) o pedidos.ver_todos: los de todos. "Cobrar" abre el pedido en
 *   Cobrar pedidos (/pedidos/cobrar?pedido=12).
 * - Vendedor (pedidos.crear): "Mis pedidos" con su estado; puede cancelar los suyos pendientes.
 * - Cobrados (con la venta) y cancelados (con el motivo).
 */
function PedidosPage() {
  const navegar = useNavigate();
  const toast = useToast();
  const { usuario, tienePermiso } = useAuth();
  const puede = {
    cobrar: tienePermiso(PERMISOS.PEDIDOS_COBRAR),
    cancelarTodos: tienePermiso(PERMISOS.PEDIDOS_CANCELAR),
    verTodos: tienePermiso([PERMISOS.PEDIDOS_COBRAR, PERMISOS.PEDIDOS_VER_TODOS]),
    configurar: tienePermiso(PERMISOS.CONFIGURACION_EDITAR)
  };
  const estadoPedidos = usePedidosCaja();

  const [filtros, setFiltros] = useState({ estado: 'todos', q: '', page: 1 });
  const [cancelar, setCancelar] = useState({ abierto: false, pedido: null, apertura: 0 });

  const servicio = useCallback(({ estado, ...resto }) => listarPedidos({ ...resto, estado: estado === 'todos' ? '' : estado }), []);
  const { datos, meta, cargando, error, recargar, refrescar } = useListado(servicio, filtros);
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);

  // Cola viva: se refresca sola y cuando alguien envía, cobra o cancela desde esta pestaña
  useEffect(() => {
    const intervalo = setInterval(() => !document.hidden && refrescar(), REFRESCO);
    window.addEventListener('nexride:pedidos', refrescar);
    return () => {
      clearInterval(intervalo);
      window.removeEventListener('nexride:pedidos', refrescar);
    };
  }, [refrescar]);

  const puedeCancelar = (p) => p.estado === 'pendiente' && (puede.cancelarTodos || p.vendedorId === usuario?.id);

  const confirmarCancelacion = async (motivo) => {
    try {
      const pedido = await cancelarPedido(cancelar.pedido.id, motivo);
      toast.exito(`Pedido ${pedido.numero} cancelado`);
      setCancelar((c) => ({ ...c, abierto: false }));
      recargar();
    } catch (err) {
      toast.error(err.message);
      if (err.status === 409) {
        setCancelar((c) => ({ ...c, abierto: false }));
        recargar();
      }
    }
  };

  const columnas = [
    {
      clave: 'numero',
      titulo: 'Pedido',
      principal: true,
      render: (p) => (
        <span className="pedidos-page__pedido">
          <strong>{p.numero}</strong>
          <small title={formatearFechaHora(p.createdAt)}>{haceCuanto(p.createdAt)}</small>
        </span>
      )
    },
    ...(puede.verTodos ? [{ clave: 'vendedor', titulo: 'Vendedor', render: (p) => p.vendedor?.nombre }] : []),
    { clave: 'cliente', titulo: 'Cliente', render: (p) => p.cliente?.nombre ?? <span className="pedidos-page__muted">Consumidor final</span> },
    { clave: 'lineas', titulo: 'Productos', alinear: 'centro', ocultarEnMovil: true, render: (p) => <span className="tabular">{formatoNumero(p.lineas)}</span> },
    {
      clave: 'total',
      titulo: 'Total',
      alinear: 'derecha',
      render: (p) => (
        <span className="pedidos-page__total">
          <strong className="tabular">{formatoMoneda(p.venta?.total ?? p.total)}</strong>
          {p.descuento > 0 && p.estado === 'pendiente' && <small>con − {formatoMoneda(p.descuento)} propuesto</small>}
        </span>
      )
    },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (p) => (
        <span className="pedidos-page__estado">
          <Badge variante={ESTADOS[p.estado].variante} punto>{ESTADOS[p.estado].etiqueta}</Badge>
          {p.estado === 'cobrado' && <small>{p.venta?.numero}{p.cajero ? ` · ${p.cajero.nombre}` : ''}</small>}
          {p.estado === 'cancelado' && <small title={p.motivoCancelacion}>{p.motivoCancelacion}</small>}
        </span>
      )
    },
    {
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (p) => (
        <span className="pedidos-page__acciones" onClick={(e) => e.stopPropagation()}>
          {p.estado === 'pendiente' && puede.cobrar && (
            <Button tamano="sm" icono="wallet" onClick={() => navegar(`/pedidos/cobrar?pedido=${p.id}`)}>Cobrar</Button>
          )}
          {puedeCancelar(p) && (
            <Button
              variante="ghost"
              tamano="sm"
              icono="close"
              soloIcono
              title="Cancelar pedido"
              aria-label={`Cancelar el pedido ${p.numero}`}
              onClick={() => setCancelar((c) => ({ abierto: true, pedido: p, apertura: c.apertura + 1 }))}
            />
          )}
        </span>
      )
    }
  ];

  const abrirFila = (p) => {
    if (p.estado === 'pendiente' && puede.cobrar) navegar(`/pedidos/cobrar?pedido=${p.id}`);
    else if (p.venta) navegar(`/ventas/${p.venta.id}`);
  };

  // Pedidos desactivados en Configuración
  if (!estadoPedidos.cargando && !estadoPedidos.activo) {
    return (
      <div className="pedidos-page">
        <PageHeader titulo="Historial de pedidos" descripcion="El vendedor envía el pedido y la caja lo cobra" />
        <EmptyState
          icono="send"
          titulo="Los pedidos a caja están apagados"
          descripcion={puede.configurar
            ? 'Actívalos en Configuración → Caja para que los vendedores envíen sus pedidos a la caja.'
            : 'El administrador los activa en Configuración. Mientras tanto se vende directo en el punto de venta.'}
          accion={puede.configurar && <Link to="/configuracion?tab=caja" className="pedidos-page__enlace">Ir a Configuración</Link>}
        />
      </div>
    );
  }

  const hayFiltros = filtros.q || filtros.estado !== 'pendiente';

  return (
    <div className="pedidos-page">
      <PageHeader
        titulo={puede.verTodos ? 'Historial de pedidos' : 'Mis pedidos'}
        descripcion={puede.verTodos ? 'Por cobrar, cobrados y cancelados' : 'Los pedidos que enviaste a la caja'}
        acciones={(
          <>
            {puede.cobrar && <Button variante="secondary" icono="inbox" onClick={() => navegar('/pedidos/cobrar')}>Cobrar pedidos</Button>}
            {tienePermiso(PERMISOS.PEDIDOS_CREAR) && <Button icono="send" onClick={() => navegar('/pedidos/nuevo')}>Nuevo pedido</Button>}
          </>
        )}
      />

      {filtros.estado === 'pendiente' && (
        <div className={`pedidos-page__cola${meta?.total ? ' pedidos-page__cola--hay' : ''}`} role="status" aria-live="polite">
          {meta ? (
            <>
              <strong className="tabular">{formatoNumero(meta.total)}</strong>
              <span>{meta.total === 1 ? 'pedido esperando' : 'pedidos esperando'} · se actualiza solo</span>
            </>
          ) : <Skeleton ancho="12rem" />}
        </div>
      )}

      <div className="pedidos-page__filtros">
        <SegmentedControl
          etiqueta="Estado"
          valor={filtros.estado}
          onCambiar={(estado) => setFiltros((f) => ({ ...f, estado, page: 1 }))}
          opciones={[
            { valor: 'pendiente', etiqueta: 'Por cobrar' },
            { valor: 'cobrado', etiqueta: 'Cobrados' },
            { valor: 'cancelado', etiqueta: 'Cancelados' },
            { valor: 'todos', etiqueta: 'Todos' }
          ]}
        />
        <SearchBar placeholder={puede.verTodos ? 'Pedido, cliente o vendedor' : 'Pedido o cliente'} onBuscar={buscar} />
      </div>

      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={abrirFila}
        vacio={hayFiltros
          ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ningún pedido coincide con la búsqueda o el filtro' }
          : { icono: 'check-circle', titulo: 'No hay pedidos esperando', descripcion: puede.cobrar ? 'Cuando un vendedor envíe un pedido aparece aquí solo' : 'Arma el carrito en el punto de venta y usa "Enviar a caja"' }}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />

      <AnularModal
        key={cancelar.apertura}
        abierto={cancelar.abierto}
        titulo={`¿Cancelar el pedido ${cancelar.pedido?.numero}?`}
        advertencia="El pedido sale de la cola de la caja. No mueve inventario ni dinero."
        textoConfirmar="Sí, cancelar pedido"
        onClose={() => setCancelar((c) => ({ ...c, abierto: false }))}
        onAnular={confirmarCancelacion}
      />
    </div>
  );
}

export default PedidosPage;
