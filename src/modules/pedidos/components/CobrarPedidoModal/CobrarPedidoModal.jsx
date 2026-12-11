import { useEffect, useState } from 'react';
import Modal from '../../../../components/Modal/Modal';
import Icon from '../../../../components/Icon/Icon';
import Avatar from '../../../../components/Avatar/Avatar';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import Textarea from '../../../../components/Textarea/Textarea';
import ProductoMiniatura from '../../../inventario/components/ProductoMiniatura/ProductoMiniatura';
import ClientePos from '../../../ventas/components/ClientePos/ClientePos';
import PanelCobro from '../../../ventas/components/PanelCobro/PanelCobro';
import { calcularCarrito, calcularLinea, itemsDeCarrito, precioDe, unidadesPorProducto } from '../../../ventas/utils/calculosVenta';
import { obtenerPedido, cobrarPedido } from '../../services/pedidos.service';
import { useToast } from '../../../../hooks/useToast';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { formatearFechaHora, haceCuanto } from '../../../../utils/fechas';
import { desgloseStock, etiquetaPresentacion, plural } from '../../../inventario/utils/presentaciones';
import { cx } from '../../../../utils/clases';
import './CobrarPedidoModal.css';

/**
 * Ventana flotante para cobrar un pedido a caja. El padre le cambia la `key` en cada apertura.
 * - Trae el pedido completo (precio y stock de hoy): vendedor, hace cuánto, nota y productos con
 *   cantidad, precio y descuento del vendedor (no se editan aquí; si hay que cambiarlos se rechaza).
 * - Cliente: viene el que escogió el vendedor; se puede cambiar o registrar uno nuevo. Crédito y
 *   financiera piden cliente registrado (el panel lo avisa y abre el buscador).
 * - Cobro completo (PanelCobro): contado, crédito o financiera, medios de pago, notas y "Cobrar".
 * - `onCobrado(venta)` al terminar. `onConflicto()` si otro cajero ya lo cobró o lo cancelaron.
 */
function CobrarPedidoModal({ pedidoId, abierto, onClose, onCobrado, onConflicto, caja, metodos, financieras, puede }) {
  const toast = useToast();
  const [estado, setEstado] = useState({ cargando: true, error: null, pedido: null });
  const [cliente, setCliente] = useState(null);
  const [observaciones, setObservaciones] = useState('');
  const [clienteAbierto, setClienteAbierto] = useState(false);

  useEffect(() => {
    if (!pedidoId) return undefined;
    let vigente = true;
    obtenerPedido(pedidoId)
      .then((pedido) => {
        if (!vigente) return;
        if (pedido.estado !== 'pendiente') {
          toast.aviso(pedido.estado === 'cobrado' ? `El pedido ${pedido.numero} ya se cobró` : `El pedido ${pedido.numero} está cancelado`);
          onConflicto();
          return;
        }
        setEstado({ cargando: false, error: null, pedido });
        setCliente(pedido.cliente ?? null);
        setObservaciones(pedido.observaciones ?? '');
      })
      .catch((error) => vigente && setEstado({ cargando: false, error: error.message, pedido: null }));
    return () => {
      vigente = false;
    };
    // Solo al abrir (el padre cambia la key en cada apertura)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedidoId]);

  const pedido = estado.pedido;
  const lineas = (pedido?.detalles ?? []).map((d) => ({
    id: d.id,
    producto: d.producto,
    presentacion: d.presentacion,
    cantidad: d.cantidad,
    precioUnitario: d.precioUnitario,
    descuento: d.descuento
  }));
  const totales = calcularCarrito(lineas);
  const porProducto = unidadesPorProducto(lineas);
  const conDescuentos = lineas.some((l) => l.descuento > 0 || l.precioUnitario !== null);

  const bloqueo = (() => {
    if (!pedido) return 'Cargando el pedido…';
    if (totales.problemas) return 'No hay stock suficiente de algún producto: rechaza el pedido o ajusta el inventario';
    if (conDescuentos && !puede.descuentos) return 'El pedido trae descuentos y no tienes permiso para darlos';
    return null;
  })();

  const cobrar = async ({ tipo, pagos, plazoDias, financiacion }) => {
    try {
      const { venta } = await cobrarPedido(pedido.id, {
        tipo,
        clienteId: cliente?.id,
        plazoDias,
        financiacion,
        pagos,
        observaciones: observaciones.trim() || undefined,
        items: itemsDeCarrito(lineas)
      });
      onCobrado(venta, pedido);
    } catch (error) {
      toast.error(error.message, { titulo: 'No se cobró el pedido' });
      if (error.status === 409 && /pedido/i.test(error.message)) onConflicto();
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={onClose}
      titulo={pedido ? `Cobrar pedido ${pedido.numero}` : 'Cobrar pedido'}
      descripcion={pedido ? `De ${pedido.vendedor?.nombre ?? 'vendedor'} · ${haceCuanto(pedido.createdAt)}` : 'Cargando…'}
      tamano="lg"
      cerrarAlTocarFondo={false}
      className="cobrar-pedido"
    >
      {estado.cargando && (
        <div className="cobrar-pedido__cuerpo">
          <div className="cobrar-pedido__columna">
            <Skeleton forma="rectangulo" alto="4rem" />
            <Skeleton forma="rectangulo" alto="12rem" />
            <Skeleton forma="rectangulo" alto="5rem" />
          </div>
          <div className="cobrar-pedido__columna"><Skeleton forma="rectangulo" alto="22rem" /></div>
        </div>
      )}

      {estado.error && <EmptyState variante="error" titulo="No se pudo abrir el pedido" descripcion={estado.error} />}

      {pedido && (
        <div className="cobrar-pedido__cuerpo">
          <div className="cobrar-pedido__columna">
            {/* Quién lo envió */}
            <section className="cobrar-pedido__seccion" style={{ '--i': 0 }}>
              <div className="cobrar-pedido__vendedor">
                <Avatar nombre={pedido.vendedor?.nombre ?? '?'} />
                <span>
                  <small>Vendedor · la venta queda a su nombre</small>
                  <strong>{pedido.vendedor?.nombre}</strong>
                </span>
                <small className="cobrar-pedido__hora" title={formatearFechaHora(pedido.createdAt)}>
                  <Icon nombre="clock" tamano={14} /> {haceCuanto(pedido.createdAt)}
                </small>
              </div>
              {pedido.observaciones && (
                <p className="cobrar-pedido__nota"><Icon nombre="info" tamano={16} /><span><strong>Nota del vendedor:</strong> {pedido.observaciones}</span></p>
              )}
            </section>

            {/* Productos del pedido */}
            <section className="cobrar-pedido__seccion" style={{ '--i': 1 }}>
              <h3 className="cobrar-pedido__titulo">
                <Icon nombre="box" tamano={18} /> Productos
                <span className="cobrar-pedido__cuenta">{formatoNumero(lineas.length)}</span>
              </h3>
              <ul className="cobrar-pedido__productos">
                {lineas.map((l, i) => {
                  const calculo = calcularLinea(l, porProducto.get(l.producto.id));
                  return (
                    <li key={l.id} className={cx('cobrar-pedido__producto', calculo.sinStock && 'cobrar-pedido__producto--alerta')} style={{ '--i': i }}>
                      <ProductoMiniatura imagenUrl={l.producto.imagenUrl} nombre={l.producto.nombre} />
                      <span className="cobrar-pedido__producto-info">
                        <span className="cobrar-pedido__producto-nombre">{l.producto.nombre}</span>
                        <small>
                          {formatoNumero(l.cantidad)} {l.presentacion ? `× ${etiquetaPresentacion(l.presentacion)}` : 'und.'} × {formatoMoneda(precioDe(l))}
                          {calculo.descuento > 0 && <em> · − {formatoMoneda(calculo.descuento)}</em>}
                        </small>
                        {calculo.sinStock && <small className="cobrar-pedido__sin-stock">Solo hay {formatoNumero(l.producto.stock)} und en stock{l.presentacion ? ` (${desgloseStock(l.producto.stock, [], l.presentacion) ?? `0 ${plural(l.presentacion.nombre.toLowerCase())}`})` : ''}</small>}
                      </span>
                      <strong className="tabular">{formatoMoneda(calculo.total)}</strong>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Cliente: el del pedido, o escoger / registrar uno */}
            <section className="cobrar-pedido__seccion" style={{ '--i': 2 }}>
              <ClientePos
                cliente={cliente}
                abierto={clienteAbierto}
                onAbrir={() => setClienteAbierto(true)}
                onCerrar={() => setClienteAbierto(false)}
                onCambiar={setCliente}
              />
              {(!cliente || cliente.esSistema) && (
                <p className="cobrar-pedido__ayuda">Para cobrar a crédito o por financiera escoge o registra el cliente.</p>
              )}
            </section>
          </div>

          <div className="cobrar-pedido__columna cobrar-pedido__columna--cobro">
            <section className="cobrar-pedido__seccion" style={{ '--i': 3 }}>
              <PanelCobro
                total={totales.total}
                subtotal={totales.subtotal}
                descuento={totales.descuento}
                iva={totales.iva}
                cliente={cliente}
                metodos={metodos}
                cajaAbierta={caja.abierta}
                puedeCredito={puede.credito}
                puedeFinanciera={puede.financiera}
                financieras={financieras}
                puedeDescuentos={puede.descuentos}
                bloqueo={bloqueo}
                notas={(
                  <Textarea
                    etiqueta="Notas del comprobante"
                    placeholder="Opcional"
                    filas={2}
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    maxLength={500}
                  />
                )}
                onEscogerCliente={() => setClienteAbierto(true)}
                onCobrar={cobrar}
              />
            </section>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default CobrarPedidoModal;
