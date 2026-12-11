import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Button from '../../../components/Button/Button';
import Icon from '../../../components/Icon/Icon';
import PageHeader from '../../../components/PageHeader/PageHeader';
import SearchBar from '../../../components/SearchBar/SearchBar';
import EmptyState from '../../../components/EmptyState/EmptyState';
import Skeleton from '../../../components/Skeleton/Skeleton';
import CheckExito from '../../../components/CheckExito/CheckExito';
import AnularModal from '../../compras/components/AnularModal/AnularModal';
import VentaExitosa from '../../ventas/components/VentaExitosa/VentaExitosa';
import TarjetaPedido from '../components/TarjetaPedido/TarjetaPedido';
import CobrarPedidoModal from '../components/CobrarPedidoModal/CobrarPedidoModal';
import { useMetodosPago } from '../../compras/hooks/useMetodosPago';
import { useFinancieras } from '../../financieras/hooks/useFinancieras';
import { useEstadoCaja } from '../../caja/hooks/useEstadoCaja';
import { listarPedidos, cancelarPedido } from '../services/pedidos.service';
import { usePedidosCaja } from '../hooks/usePedidosCaja';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { useContador } from '../../../hooks/useContador';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import { cx } from '../../../utils/clases';
import './CobrarPedidosPage.css';

const DURACION_CHECK = 1300;
// Lo que dura la animación de salida de una tarjeta
const DURACION_SALIDA = 400;
// La cola se actualiza sola cada 15 segundos (y al instante con el evento nexride:pedidos)
const REFRESCO = 15000;

/**
 * Cobrar pedidos (cajero): los pedidos que envían los vendedores, en tarjetas, del más viejo al
 * más nuevo. Cada tarjeta muestra vendedor, cliente, productos, nota y total, con dos botones:
 * - Rechazar: pide el motivo y cancela el pedido (no mueve inventario ni dinero).
 * - Cobrar: abre la ventana de cobro (CobrarPedidoModal) con todos los datos del pedido y el cobro
 *   completo: contado, crédito o financiera, con el cliente del pedido o uno nuevo.
 * Arriba: cuántos esperan, cuánto suman y el estado de la caja. La cola se actualiza sola.
 * Se puede llegar con la ventana abierta: /pedidos/cobrar?pedido=12 (desde la alerta o el historial).
 */
function CobrarPedidosPage() {
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = {
    descuentos: tienePermiso(PERMISOS.VENTAS_DESCUENTOS),
    credito: tienePermiso(PERMISOS.VENTAS_CREDITO),
    financiera: tienePermiso(PERMISOS.VENTAS_FINANCIERA),
    abrirCaja: tienePermiso(PERMISOS.CAJA_ABRIR),
    configurar: tienePermiso(PERMISOS.CONFIGURACION_EDITAR)
  };
  const metodos = useMetodosPago();
  const financieras = useFinancieras(puede.financiera);
  const caja = useEstadoCaja();
  const estadoPedidos = usePedidosCaja(true);
  const [parametros, setParametros] = useSearchParams();
  const pedidoUrl = parametros.get('pedido');

  const [cola, setCola] = useState({ cargando: true, error: null, pedidos: [], ahora: 0 });
  const [busqueda, setBusqueda] = useState('');
  const [saliendo, setSaliendo] = useState(() => new Set());
  // Copia de `saliendo` para el refresco: una tarjeta que se está despidiendo no se borra de golpe
  const saliendoRef = useRef(new Set());
  const [cobrando, setCobrando] = useState({ id: null, abierto: false, apertura: 0 });
  const [rechazando, setRechazando] = useState({ pedido: null, abierto: false, apertura: 0 });
  const [check, setCheck] = useState(null);
  const [vendida, setVendida] = useState(null);

  const refrescarCola = useCallback(() => {
    listarPedidos({ estado: 'pendiente', conDetalles: true, limit: 100 })
      .then(({ datos }) => setCola((c) => {
        const ids = new Set(datos.map((p) => p.id));
        const despidiendose = c.pedidos.filter((p) => saliendoRef.current.has(p.id) && !ids.has(p.id));
        const pedidos = [...datos, ...despidiendose].sort((a, b) => a.id - b.id);
        return { cargando: false, error: null, pedidos, ahora: Date.now() };
      }))
      .catch((error) => setCola((c) => ({ ...c, cargando: false, error: error.message })));
  }, []);

  useEffect(() => {
    refrescarCola();
    const intervalo = setInterval(() => !document.hidden && refrescarCola(), REFRESCO);
    window.addEventListener('nexride:pedidos', refrescarCola);
    return () => {
      clearInterval(intervalo);
      window.removeEventListener('nexride:pedidos', refrescarCola);
    };
  }, [refrescarCola]);

  const abrirCobro = useCallback((id) => setCobrando((c) => ({ id: Number(id), abierto: true, apertura: c.apertura + 1 })), []);
  const cerrarCobro = () => setCobrando((c) => ({ ...c, abierto: false }));

  // Llegó con ?pedido=12: se abre la ventana de cobro de ese pedido
  useEffect(() => {
    if (!pedidoUrl) return;
    const id = pedidoUrl;
    setParametros((p) => {
      p.delete('pedido');
      return p;
    }, { replace: true });
    // Fuera del render del efecto, para no encadenar renders
    queueMicrotask(() => abrirCobro(id));
  }, [pedidoUrl, abrirCobro, setParametros]);

  // La tarjeta se encoge y después sale de la cola. El servicio ya avisó del cambio
  // (menú y alerta), así que aquí solo se anima.
  const despedir = (id) => {
    saliendoRef.current.add(id);
    setSaliendo(new Set(saliendoRef.current));
    setTimeout(() => {
      saliendoRef.current.delete(id);
      setSaliendo(new Set(saliendoRef.current));
      setCola((c) => ({ ...c, pedidos: c.pedidos.filter((p) => p.id !== id) }));
    }, DURACION_SALIDA);
  };

  const alCobrar = (venta, pedido) => {
    cerrarCobro();
    despedir(pedido.id);
    caja.recargar();
    setCheck({ titulo: `¡Pedido ${pedido.numero} cobrado!`, detalle: venta.cambio > 0 ? `Cambio: ${formatoMoneda(venta.cambio)}` : `${venta.numero} · ${formatoMoneda(venta.totalCliente ?? venta.total)}` });
    setTimeout(() => {
      setCheck(null);
      setVendida(venta);
    }, DURACION_CHECK);
  };

  // Otro cajero ya lo cobró o lo cancelaron
  const alConflicto = () => {
    cerrarCobro();
    refrescarCola();
  };

  const confirmarRechazo = async (motivo) => {
    const pedido = rechazando.pedido;
    try {
      await cancelarPedido(pedido.id, motivo);
      toast.exito(`Pedido ${pedido.numero} rechazado`);
      setRechazando((r) => ({ ...r, abierto: false }));
      despedir(pedido.id);
    } catch (error) {
      toast.error(error.message);
      if (error.status === 409) {
        setRechazando((r) => ({ ...r, abierto: false }));
        refrescarCola();
      }
    }
  };

  // Búsqueda en la cola: número, cliente o vendedor
  const texto = busqueda.trim().toLowerCase();
  const visibles = texto
    ? cola.pedidos.filter((p) => [p.numero, p.cliente?.nombre, p.vendedor?.nombre].some((v) => v?.toLowerCase().includes(texto)))
    : cola.pedidos;
  const totalCola = cola.pedidos.reduce((s, p) => s + Number(p.total), 0);
  const cantidadAnimada = useContador(cola.pedidos.length, 500);
  const totalAnimado = useContador(totalCola, 700);

  const encabezado = (
    <PageHeader
      titulo="Cobrar pedidos"
      descripcion="Los pedidos que envían los vendedores. Revisa cada uno y cóbralo o recházalo."
      acciones={<Link to="/pedidos"><Button variante="secondary" icono="history">Historial</Button></Link>}
    />
  );

  if (!estadoPedidos.cargando && !estadoPedidos.activo) {
    return (
      <div className="cobrar-pedidos">
        {encabezado}
        <EmptyState
          icono="send"
          titulo="Pedidos a caja desactivados"
          descripcion="Se activan en Configuración → Caja. Mientras tanto se vende en el punto de venta."
          accion={puede.configurar && <Link to="/configuracion"><Button variante="secondary" icono="settings">Ir a Configuración</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="cobrar-pedidos">
      {encabezado}

      {/* Resumen: cuántos esperan, cuánto suman y la caja */}
      <section className="cobrar-pedidos__resumen" aria-label="Resumen">
        <div className={cx('cobrar-pedidos__dato', cola.pedidos.length > 0 && 'cobrar-pedidos__dato--alerta')}>
          <span className="cobrar-pedidos__dato-icono"><Icon nombre="inbox" tamano={22} /></span>
          <span>
            <small>Pedidos esperando</small>
            <strong className="tabular">{formatoNumero(Math.round(cantidadAnimada))}</strong>
          </span>
        </div>
        <div className="cobrar-pedidos__dato">
          <span className="cobrar-pedidos__dato-icono"><Icon nombre="wallet" tamano={22} /></span>
          <span>
            <small>Total por cobrar</small>
            <strong className="tabular">{formatoMoneda(Math.round(totalAnimado))}</strong>
          </span>
        </div>
        <div className={cx('cobrar-pedidos__dato', !caja.cargando && (caja.abierta ? 'cobrar-pedidos__dato--abierta' : 'cobrar-pedidos__dato--cerrada'))}>
          <span className="cobrar-pedidos__dato-icono"><Icon nombre={caja.abierta ? 'store' : 'lock'} tamano={22} /></span>
          <span>
            <small>Caja</small>
            <strong>{caja.cargando ? '…' : caja.abierta ? `${caja.nombre || 'Caja'} · abierta` : 'Cerrada: sin efectivo'}</strong>
          </span>
          {!caja.cargando && !caja.abierta && puede.abrirCaja && <Link to="/caja" className="cobrar-pedidos__abrir">Abrir</Link>}
        </div>
      </section>

      {cola.pedidos.length > 0 && (
        <SearchBar placeholder="Buscar por número, cliente o vendedor" onBuscar={setBusqueda} />
      )}

      {cola.cargando && (
        <div className="cobrar-pedidos__grilla">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} forma="rectangulo" alto="22rem" />)}</div>
      )}

      {!cola.cargando && cola.error && (
        <EmptyState variante="error" titulo="No se pudo cargar la cola" descripcion={cola.error} onReintentar={refrescarCola} />
      )}

      {!cola.cargando && !cola.error && cola.pedidos.length === 0 && (
        <div className="cobrar-pedidos__vacio">
          <span className="cobrar-pedidos__vacio-icono"><Icon nombre="check" tamano={34} /></span>
          <p className="cobrar-pedidos__vacio-titulo">Todo al día</p>
          <p>No hay pedidos esperando. Cuando un vendedor envíe uno, aparece aquí y te sale un aviso.</p>
        </div>
      )}

      {!cola.cargando && cola.pedidos.length > 0 && visibles.length === 0 && (
        <EmptyState compacto icono="search" titulo="Sin resultados" descripcion={`Ningún pedido coincide con "${busqueda}"`} />
      )}

      {visibles.length > 0 && (
        <div className="cobrar-pedidos__grilla">
          {visibles.map((p, i) => (
            <TarjetaPedido
              key={p.id}
              pedido={p}
              ahora={cola.ahora}
              indice={i}
              saliendo={saliendo.has(p.id)}
              onCobrar={() => abrirCobro(p.id)}
              onRechazar={(pedido) => setRechazando((r) => ({ pedido, abierto: true, apertura: r.apertura + 1 }))}
            />
          ))}
        </div>
      )}

      {cobrando.id && (
        <CobrarPedidoModal
          key={cobrando.apertura}
          pedidoId={cobrando.id}
          abierto={cobrando.abierto}
          onClose={cerrarCobro}
          onCobrado={alCobrar}
          onConflicto={alConflicto}
          caja={caja}
          metodos={metodos}
          financieras={financieras}
          puede={puede}
        />
      )}

      <AnularModal
        key={`rechazo-${rechazando.apertura}`}
        abierto={rechazando.abierto}
        titulo={`¿Rechazar el pedido ${rechazando.pedido?.numero ?? ''}?`}
        advertencia="El pedido sale de la cola y queda cancelado con el motivo. No mueve inventario ni dinero."
        textoConfirmar="Sí, rechazar"
        onClose={() => setRechazando((r) => ({ ...r, abierto: false }))}
        onAnular={confirmarRechazo}
      />

      <CheckExito visible={Boolean(check)} titulo={check?.titulo} detalle={check?.detalle} />
      <VentaExitosa venta={vendida} formatoComprobante="tirilla" onNuevaVenta={() => setVendida(null)} />
    </div>
  );
}

export default CobrarPedidosPage;
