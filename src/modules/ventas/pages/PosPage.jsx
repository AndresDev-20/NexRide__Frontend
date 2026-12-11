import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/Button/Button';
import Icon from '../../../components/Icon/Icon';
import Textarea from '../../../components/Textarea/Textarea';
import PageHeader from '../../../components/PageHeader/PageHeader';
import EmptyState from '../../../components/EmptyState/EmptyState';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import CheckExito from '../../../components/CheckExito/CheckExito';
import BuscadorPos from '../components/BuscadorPos/BuscadorPos';
import CarritoLineas from '../components/CarritoLineas/CarritoLineas';
import ClientePos from '../components/ClientePos/ClientePos';
import PanelCobro from '../components/PanelCobro/PanelCobro';
import VentaExitosa from '../components/VentaExitosa/VentaExitosa';
import TarjetaVenta from '../components/TarjetaVenta/TarjetaVenta';
import CajaVendedor from '../components/CajaVendedor/CajaVendedor';
import DisposicionVenta from '../components/DisposicionVenta/DisposicionVenta';
import { useCarrito } from '../hooks/useCarrito';
import { useMetodosPago } from '../../compras/hooks/useMetodosPago';
import { useFinancieras } from '../../financieras/hooks/useFinancieras';
import { useEstadoCaja } from '../../caja/hooks/useEstadoCaja';
import { usePedidosCaja } from '../../pedidos/hooks/usePedidosCaja';
import { registrarVenta } from '../services/ventas.service';
import { calcularCarrito, itemsDeCarrito, unidadesPorProducto } from '../utils/calculosVenta';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { useAtajos } from '../../../hooks/useAtajos';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import './PosPage.css';

// Lo que se ve el check antes de mostrar el comprobante
const DURACION_CHECK = 1300;

/**
 * Punto de venta (pensado para tablet), sin ventanas para cobrar:
 * - Arriba: la caja (abierta o cerrada) y el vendedor (quien está en sesión).
 * - "Buscar o escanear": campo grande con foco automático (lector de código o texto) y resultados.
 *   En computador queda fijo mientras se baja por la venta.
 * - "Venta": productos con cantidades, precio y descuento por línea, cliente y el cobro (PanelCobro):
 *   total, forma de pago, medio y valor, notas, "Cancelar venta" y "Cobrar" (o F8).
 *   En celular y tablet va debajo del buscador y una barra fija con el total lleva al cobro.
 * - Si los pedidos a caja están activos, quien no cobra pedidos no vende aquí: se le indica que
 *   use "Pedido a caja" (el backend también lo exige). El cajero ve cuántos pedidos esperan.
 * Al terminar: check animado y comprobante para imprimir o enviar. El carrito se guarda en el
 * navegador por si se recarga la página.
 * Atajos: F2 buscar, F4 cliente, F8 cobrar, Supr quitar la última línea.
 */
function PosPage() {
  const toast = useToast();
  const { usuario, tienePermiso } = useAuth();
  const puede = {
    descuentos: tienePermiso(PERMISOS.VENTAS_DESCUENTOS),
    credito: tienePermiso(PERMISOS.VENTAS_CREDITO),
    financiera: tienePermiso(PERMISOS.VENTAS_FINANCIERA),
    abrirCaja: tienePermiso(PERMISOS.CAJA_ABRIR),
    enviarPedido: tienePermiso(PERMISOS.PEDIDOS_CREAR),
    cobrarPedido: tienePermiso(PERMISOS.PEDIDOS_COBRAR)
  };
  const carrito = useCarrito(usuario?.id, 'pos');
  const metodos = useMetodosPago();
  const financieras = useFinancieras(puede.financiera);
  const caja = useEstadoCaja();
  const pedidos = usePedidosCaja(puede.enviarPedido || puede.cobrarPedido);
  const buscador = useRef(null);

  const [versionCobro, setVersionCobro] = useState(0);
  const [clienteAbierto, setClienteAbierto] = useState(false);
  const [vaciando, setVaciando] = useState(false);
  const [check, setCheck] = useState(null);
  const [vendida, setVendida] = useState(null);

  // Con pedidos activos, quien no cobra pedidos arma el pedido en "Pedido a caja"
  const soloPedidos = pedidos.activo && !puede.cobrarPedido;

  const totales = calcularCarrito(carrito.lineas);
  const unidadesEnCarrito = useCallback((id) => unidadesPorProducto(carrito.lineas).get(id) ?? 0, [carrito.lineas]);
  const conPropuestas = carrito.lineas.some((l) => l.descuento > 0 || l.precioUnitario !== null);
  const cantidadLineas = carrito.lineas.length;

  const enfocarBuscador = () => buscador.current?.focus();

  const agregar = (producto, presentacion = null) => {
    carrito.agregar(producto, presentacion);
    enfocarBuscador();
  };

  // Por qué todavía no se puede cobrar (el panel lo muestra y apaga "Cobrar")
  const bloqueo = (() => {
    if (!cantidadLineas) return 'Agrega productos para cobrar';
    if (totales.problemas) return 'Revisa las líneas marcadas en rojo';
    if (!puede.descuentos && conPropuestas) return 'No tienes permiso para cambiar precios ni dar descuentos';
    return null;
  })();

  const vaciarTodo = () => {
    carrito.vaciar();
    setVersionCobro((v) => v + 1);
  };

  const cobrar = async ({ tipo, pagos, plazoDias, financiacion }) => {
    try {
      const { venta } = await registrarVenta({
        tipo,
        clienteId: carrito.cliente?.id,
        plazoDias,
        financiacion,
        pagos,
        observaciones: carrito.observaciones.trim() || undefined,
        items: itemsDeCarrito(carrito.lineas)
      });
      vaciarTodo();
      setCheck({ titulo: '¡Venta registrada!', detalle: venta.cambio > 0 ? `Cambio: ${formatoMoneda(venta.cambio)}` : `${venta.numero} · ${formatoMoneda(venta.totalCliente ?? venta.total)}` });
      caja.recargar();
      setTimeout(() => {
        setCheck(null);
        setVendida(venta);
      }, DURACION_CHECK);
    } catch (error) {
      toast.error(error.message, { titulo: 'No se registró la venta' });
    }
  };

  // Barra de abajo (celular y tablet): baja hasta el pago
  const irAlCobro = () => document.getElementById('pos-cobro')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const nuevaVenta = () => {
    setVendida(null);
    setTimeout(enfocarBuscador, 50);
  };

  const hayModal = soloPedidos || clienteAbierto || Boolean(check) || Boolean(vendida) || vaciando;
  useAtajos({
    F2: enfocarBuscador,
    F4: () => setClienteAbierto(true),
    F8: () => document.getElementById('pos-cobro')?.requestSubmit(),
    Delete: () => cantidadLineas && carrito.quitarUltimo()
  }, { activo: !hayModal });

  if (soloPedidos) {
    return (
      <div className="pos">
        <PageHeader titulo="Vender" />
        <EmptyState
          icono="send"
          titulo="Los pedidos a caja están activos"
          descripcion="Arma el pedido del cliente en Pedido a caja y la caja lo cobra."
          accion={puede.enviarPedido && <Link to="/pedidos/nuevo"><Button icono="send">Ir a Pedido a caja</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="pos">
      <PageHeader
        titulo="Vender"
        descripcion={caja.cargando ? 'Consultando la caja…' : caja.abierta ? `${caja.nombre || 'Caja'} · abierta` : 'Caja cerrada: solo transferencia, Nequi u otros medios'}
      />

      <CajaVendedor caja={caja} puedeAbrirCaja={puede.abrirCaja} vendedor={{ nombre: `${usuario?.nombre ?? ''} (tú)`, ayuda: 'La venta queda a tu nombre.' }}>
        {puede.cobrarPedido && pedidos.activo && pedidos.pendientes > 0 && (
          <Link to="/pedidos/cobrar" className="pos__pedidos" key={pedidos.pendientes}>
            <Icon nombre="inbox" tamano={18} />
            <span><strong>{pedidos.pendientes}</strong> {pedidos.pendientes === 1 ? 'pedido espera' : 'pedidos esperan'} en Cobrar pedidos</span>
          </Link>
        )}
      </CajaVendedor>

      <DisposicionVenta
        lateral={(
          <TarjetaVenta icono="search" titulo="Buscar o escanear" descripcion="Nombre, referencia, código de barras o moto.">
            <BuscadorPos ref={buscador} onAgregar={agregar} unidadesEnCarrito={unidadesEnCarrito} />
          </TarjetaVenta>
        )}
        barra={{
          cantidad: cantidadLineas,
          total: totales.total,
          onVer: irAlCobro,
          accion: <Button icono="wallet" onClick={irAlCobro} disabled={!cantidadLineas}>Cobrar</Button>
        }}
      >
        <TarjetaVenta
          icono="cart"
          titulo="Venta"
          descripcion={cantidadLineas ? `${cantidadLineas} producto(s) · ${formatoNumero(totales.unidades)} unidad(es)` : 'Aún no hay productos.'}
          contador={cantidadLineas}
        >
          <CarritoLineas carrito={carrito} puedeDescuentos={puede.descuentos} textoVacio="Busca o escanea un producto para empezar la venta." />

          <ClientePos
            cliente={carrito.cliente}
            abierto={clienteAbierto}
            onAbrir={() => setClienteAbierto(true)}
            onCerrar={() => setClienteAbierto(false)}
            onCambiar={carrito.ponerCliente}
          />

          <PanelCobro
            key={versionCobro}
            total={totales.total}
            subtotal={totales.subtotal}
            descuento={totales.descuento}
            iva={totales.iva}
            cliente={carrito.cliente}
            metodos={metodos}
            cajaAbierta={caja.abierta}
            puedeCredito={puede.credito}
            puedeFinanciera={puede.financiera}
            financieras={financieras}
            puedeDescuentos={puede.descuentos}
            bloqueo={bloqueo}
            notas={(
              <Textarea
                etiqueta="Notas"
                placeholder="Opcional. Sale en el comprobante"
                filas={2}
                value={carrito.observaciones}
                onChange={(e) => carrito.ponerObservaciones(e.target.value)}
                maxLength={500}
              />
            )}
            onEscogerCliente={() => setClienteAbierto(true)}
            onCancelar={cantidadLineas ? () => setVaciando(true) : null}
            onCobrar={cobrar}
          />
        </TarjetaVenta>
      </DisposicionVenta>

      <ConfirmDialog
        abierto={vaciando}
        titulo="¿Cancelar la venta?"
        mensaje="Se quitan todos los productos y el cliente de esta venta."
        textoConfirmar="Sí, cancelar"
        onConfirm={() => {
          vaciarTodo();
          setVaciando(false);
          enfocarBuscador();
        }}
        onCancel={() => setVaciando(false)}
      />

      <CheckExito visible={Boolean(check)} titulo={check?.titulo} detalle={check?.detalle} />
      <VentaExitosa venta={vendida} formatoComprobante="tirilla" onNuevaVenta={nuevaVenta} />
    </div>
  );
}

export default PosPage;
