import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/Button/Button';
import Textarea from '../../../components/Textarea/Textarea';
import PageHeader from '../../../components/PageHeader/PageHeader';
import EmptyState from '../../../components/EmptyState/EmptyState';
import Skeleton from '../../../components/Skeleton/Skeleton';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import CheckExito from '../../../components/CheckExito/CheckExito';
import BuscadorPos from '../../ventas/components/BuscadorPos/BuscadorPos';
import CarritoLineas from '../../ventas/components/CarritoLineas/CarritoLineas';
import ClientePos from '../../ventas/components/ClientePos/ClientePos';
import TarjetaVenta from '../../ventas/components/TarjetaVenta/TarjetaVenta';
import TotalVenta from '../../ventas/components/TotalVenta/TotalVenta';
import CajaVendedor from '../../ventas/components/CajaVendedor/CajaVendedor';
import DisposicionVenta from '../../ventas/components/DisposicionVenta/DisposicionVenta';
import { useCarrito } from '../../ventas/hooks/useCarrito';
import { calcularCarrito, itemsDeCarrito, unidadesPorProducto } from '../../ventas/utils/calculosVenta';
import { enviarPedido, avisarCambioPedidos } from '../services/pedidos.service';
import { usePedidosCaja } from '../hooks/usePedidosCaja';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { useAtajos } from '../../../hooks/useAtajos';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import './NuevoPedidoPage.css';

const DURACION_CHECK = 1400;

/**
 * Pedido a caja (vendedor): escoge los productos y el cliente (o lo registra) y envía el pedido
 * a la caja, donde lo cobran en "Cobrar pedidos". Aquí no se cobra.
 * - Precio y descuento por línea solo con el permiso ventas.descuentos (el backend también lo exige).
 * - El pedido a medias se guarda en el navegador, aparte del carrito del punto de venta.
 * - Al enviar: check animado, aviso a la caja y la pantalla queda lista para el siguiente cliente.
 * Atajos: F2 buscar, F4 cliente, F8 enviar, Supr quitar la última línea.
 */
function NuevoPedidoPage() {
  const toast = useToast();
  const { usuario, tienePermiso } = useAuth();
  const puedeDescuentos = tienePermiso(PERMISOS.VENTAS_DESCUENTOS);
  const carrito = useCarrito(usuario?.id, 'pedido');
  const pedidos = usePedidosCaja(true);
  const buscador = useRef(null);

  const [clienteAbierto, setClienteAbierto] = useState(false);
  const [vaciando, setVaciando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [check, setCheck] = useState(null);

  const totales = calcularCarrito(carrito.lineas);
  const unidadesEnCarrito = useCallback((id) => unidadesPorProducto(carrito.lineas).get(id) ?? 0, [carrito.lineas]);
  const cantidadLineas = carrito.lineas.length;
  const conPropuestas = carrito.lineas.some((l) => l.descuento > 0 || l.precioUnitario !== null);

  const problema = (() => {
    if (!cantidadLineas) return 'Agrega productos al pedido';
    if (totales.problemas) return 'Revisa las líneas marcadas en rojo';
    if (!puedeDescuentos && conPropuestas) return 'No tienes permiso para cambiar precios ni dar descuentos';
    return null;
  })();

  const enfocarBuscador = () => buscador.current?.focus();

  const agregar = (producto, presentacion = null) => {
    carrito.agregar(producto, presentacion);
    enfocarBuscador();
  };

  const enviar = async () => {
    if (problema) {
      toast.aviso(problema);
      return;
    }
    setEnviando(true);
    try {
      const pedido = await enviarPedido({
        clienteId: carrito.cliente && !carrito.cliente.esSistema ? carrito.cliente.id : undefined,
        observaciones: carrito.observaciones.trim() || undefined,
        items: itemsDeCarrito(carrito.lineas)
      });
      carrito.vaciar();
      avisarCambioPedidos();
      setCheck({ titulo: '¡Pedido enviado a la caja!', detalle: `${pedido.numero} · ${formatoMoneda(pedido.total)}` });
      setTimeout(() => {
        setCheck(null);
        enfocarBuscador();
      }, DURACION_CHECK);
    } catch (error) {
      toast.error(error.message, { titulo: 'No se envió el pedido' });
    } finally {
      setEnviando(false);
    }
  };

  const irAlPedido = () => document.getElementById('pedido-enviar')?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const desactivado = !pedidos.cargando && !pedidos.activo;
  useAtajos({
    F2: enfocarBuscador,
    F4: () => setClienteAbierto(true),
    F8: enviar,
    Delete: () => cantidadLineas && carrito.quitarUltimo()
  }, { activo: !desactivado && !clienteAbierto && !vaciando && !check });

  const encabezado = (
    <PageHeader
      titulo="Pedido a caja"
      descripcion="Escoge los productos y el cliente, y envía el pedido a la caja para que lo cobren."
      acciones={<Link to="/pedidos"><Button variante="secondary" icono="history">Mis pedidos</Button></Link>}
    />
  );

  if (pedidos.cargando) {
    return (
      <div className="nuevo-pedido">
        {encabezado}
        <Skeleton forma="rectangulo" alto="20rem" />
      </div>
    );
  }

  if (desactivado) {
    return (
      <div className="nuevo-pedido">
        {encabezado}
        <EmptyState icono="send" titulo="Pedidos a caja desactivados" descripcion="El administrador lo activa en Configuración → Caja. Mientras tanto se vende en el punto de venta." />
      </div>
    );
  }

  return (
    <div className="nuevo-pedido">
      {encabezado}

      <CajaVendedor vendedor={{ nombre: `${usuario?.nombre ?? ''} (tú)`, ayuda: 'El pedido y la venta quedan a tu nombre; la caja lo cobra.' }} />

      <DisposicionVenta
        lateral={(
          <TarjetaVenta icono="search" titulo="Buscar o escanear" descripcion="Nombre, referencia, código de barras o moto.">
            <BuscadorPos ref={buscador} onAgregar={agregar} unidadesEnCarrito={unidadesEnCarrito} textoF8="Enviar" />
          </TarjetaVenta>
        )}
        barra={{
          cantidad: cantidadLineas,
          total: totales.total,
          onVer: irAlPedido,
          accion: <Button icono="send" onClick={enviar} cargando={enviando} disabled={Boolean(problema)}>Enviar</Button>
        }}
      >
        <TarjetaVenta
          icono="send"
          titulo="Pedido"
          descripcion={cantidadLineas ? `${cantidadLineas} producto(s) · ${formatoNumero(totales.unidades)} unidad(es)` : 'Aún no hay productos.'}
          contador={cantidadLineas}
        >
          <CarritoLineas carrito={carrito} puedeDescuentos={puedeDescuentos} textoVacio="Busca o escanea los productos que lleva el cliente." />

          <ClientePos
            cliente={carrito.cliente}
            abierto={clienteAbierto}
            onAbrir={() => setClienteAbierto(true)}
            onCerrar={() => setClienteAbierto(false)}
            onCambiar={carrito.ponerCliente}
          />

          <TotalVenta
            etiqueta="Total del pedido"
            total={totales.total}
            filas={[
              { etiqueta: 'Subtotal', valor: totales.subtotal, siempre: true },
              { etiqueta: 'Descuento', valor: totales.descuento, signo: '−' },
              { etiqueta: 'IVA incluido', valor: totales.iva }
            ]}
          />

          <Textarea
            etiqueta="Notas para la caja"
            placeholder="Opcional. Por ejemplo: paga con tarjeta, viene por la tarde…"
            filas={2}
            value={carrito.observaciones}
            onChange={(e) => carrito.ponerObservaciones(e.target.value)}
            maxLength={500}
          />

          {problema && cantidadLineas > 0 && <p className="nuevo-pedido__problema" role="alert">{problema}</p>}

          <div className="nuevo-pedido__botones">
            <Button variante="secondary" icono="close" anchoCompleto onClick={() => setVaciando(true)} disabled={!cantidadLineas && !carrito.cliente}>
              Cancelar pedido
            </Button>
            <Button id="pedido-enviar" tamano="lg" icono="send" anchoCompleto onClick={enviar} cargando={enviando} disabled={Boolean(problema)} className="nuevo-pedido__enviar">
              Enviar pedido {cantidadLineas > 0 && formatoMoneda(totales.total)} <kbd>F8</kbd>
            </Button>
          </div>
        </TarjetaVenta>
      </DisposicionVenta>

      <ConfirmDialog
        abierto={vaciando}
        titulo="¿Cancelar el pedido?"
        mensaje="Se quitan todos los productos y el cliente. No se envía nada a la caja."
        textoConfirmar="Sí, cancelar"
        onConfirm={() => {
          carrito.vaciar();
          setVaciando(false);
          enfocarBuscador();
        }}
        onCancel={() => setVaciando(false)}
      />

      <CheckExito visible={Boolean(check)} titulo={check?.titulo} detalle={check?.detalle} />
    </div>
  );
}

export default NuevoPedidoPage;
