import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../../components/Button/Button';
import Icon from '../../../components/Icon/Icon';
import Input from '../../../components/Input/Input';
import EmptyState from '../../../components/EmptyState/EmptyState';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import CheckExito from '../../../components/CheckExito/CheckExito';
import BuscadorPos from '../components/BuscadorPos/BuscadorPos';
import LineaCarrito from '../components/LineaCarrito/LineaCarrito';
import ClientePos from '../components/ClientePos/ClientePos';
import CobroModal from '../components/CobroModal/CobroModal';
import VentaExitosa from '../components/VentaExitosa/VentaExitosa';
import { useCarrito } from '../hooks/useCarrito';
import { useMetodosPago } from '../../compras/hooks/useMetodosPago';
import { registrarVenta } from '../services/ventas.service';
import { obtenerEstadoCaja } from '../../caja/services/caja.service';
import { calcularCarrito } from '../utils/calculosVenta';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { useAtajos } from '../../../hooks/useAtajos';
import { useContador } from '../../../hooks/useContador';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import { cx } from '../../../utils/clases';
import './PosPage.css';

// Lo que se ve el check antes de mostrar el comprobante
const DURACION_CHECK = 1300;

/**
 * Punto de venta (pensado para tablet):
 * - Izquierda: buscador grande con foco automático (lector de código o texto) y resultados.
 * - Derecha: cliente (opcional), carrito con cantidades y total en vivo, y Cobrar.
 *   En celular el carrito se abre desde una barra fija abajo.
 * - Cobro: efectivo con cambio, pago mixto o crédito. Al terminar: check animado y comprobante
 *   para imprimir o enviar. El carrito se guarda en el navegador por si se recarga la página.
 * Atajos: F2 buscar, F4 cliente, F8 cobrar, Supr quitar la última línea.
 */
function PosPage() {
  const toast = useToast();
  const { usuario, tienePermiso } = useAuth();
  const puede = {
    descuentos: tienePermiso(PERMISOS.VENTAS_DESCUENTOS),
    credito: tienePermiso(PERMISOS.VENTAS_CREDITO),
    abrirCaja: tienePermiso(PERMISOS.CAJA_ABRIR)
  };
  const carrito = useCarrito(usuario?.id);
  const metodos = useMetodosPago();
  const buscador = useRef(null);

  const [caja, setCaja] = useState({ cargando: true, abierta: false });
  const [versionCaja, setVersionCaja] = useState(0);
  const [clienteAbierto, setClienteAbierto] = useState(false);
  const [cobro, setCobro] = useState({ abierto: false, tipoInicial: 'contado', apertura: 0, volverCredito: false });
  const [vaciando, setVaciando] = useState(false);
  const [carritoMovil, setCarritoMovil] = useState(false);
  const [check, setCheck] = useState(null);
  const [vendida, setVendida] = useState(null);

  // Estado de la caja: decide si se puede recibir efectivo
  useEffect(() => {
    let vigente = true;
    obtenerEstadoCaja()
      .then((e) => vigente && setCaja({ cargando: false, abierta: Boolean(e.turno) }))
      .catch(() => vigente && setCaja({ cargando: false, abierta: false }));
    return () => {
      vigente = false;
    };
  }, [versionCaja]);

  const totales = calcularCarrito(carrito.lineas);
  const totalAnimado = useContador(totales.total, 350);
  const cantidadEnCarrito = useCallback((id) => carrito.lineas.find((l) => l.producto.id === id)?.cantidad ?? 0, [carrito.lineas]);

  const enfocarBuscador = () => buscador.current?.focus();

  const agregar = (producto) => {
    carrito.agregar(producto);
    enfocarBuscador();
  };

  const abrirCobro = (tipoInicial = 'contado') => {
    if (!carrito.lineas.length) {
      toast.aviso('Agrega al menos un producto');
      return;
    }
    if (totales.problemas) {
      toast.error('Revisa las líneas marcadas en rojo antes de cobrar');
      return;
    }
    setCarritoMovil(false);
    setCobro((c) => ({ abierto: true, tipoInicial, apertura: c.apertura + 1, volverCredito: false }));
  };

  // Crédito sin cliente: se cierra el cobro, se escoge el cliente y el cobro vuelve en crédito
  const escogerClienteParaCredito = () => {
    setCobro((c) => ({ ...c, abierto: false, volverCredito: true }));
    setClienteAbierto(true);
  };

  const cambiarCliente = (cliente) => {
    carrito.ponerCliente(cliente);
    if (cobro.volverCredito && cliente) setCobro((c) => ({ abierto: true, tipoInicial: 'credito', apertura: c.apertura + 1, volverCredito: false }));
  };

  const cobrar = async ({ tipo, pagos, plazoDias }) => {
    try {
      const { venta } = await registrarVenta({
        tipo,
        clienteId: carrito.cliente?.id,
        plazoDias,
        pagos,
        observaciones: carrito.observaciones.trim() || undefined,
        items: carrito.lineas.map((l) => ({
          productoId: l.producto.id,
          cantidad: l.cantidad,
          ...(l.precioUnitario !== null ? { precioUnitario: l.precioUnitario } : {}),
          ...(l.descuento ? { descuento: l.descuento } : {})
        }))
      });
      setCobro((c) => ({ ...c, abierto: false }));
      carrito.vaciar();
      setCheck(venta);
      setVersionCaja((v) => v + 1);
      setTimeout(() => {
        setCheck(null);
        setVendida(venta);
      }, DURACION_CHECK);
    } catch (error) {
      toast.error(error.message, { titulo: 'No se registró la venta' });
    }
  };

  const nuevaVenta = () => {
    setVendida(null);
    setTimeout(enfocarBuscador, 50);
  };

  const hayModal = cobro.abierto || clienteAbierto || Boolean(check) || Boolean(vendida) || vaciando;
  useAtajos({
    F2: enfocarBuscador,
    F4: () => setClienteAbierto(true),
    F8: () => abrirCobro(),
    Delete: () => carrito.lineas.length && carrito.quitarUltimo()
  }, { activo: !hayModal });

  return (
    <div className="pos">
      {!caja.cargando && !caja.abierta && (
        <div className="pos__aviso-caja" role="status">
          <Icon nombre="lock" tamano={18} />
          <span>La caja está cerrada: solo se puede cobrar por transferencia, Nequi u otros medios.</span>
          {puede.abrirCaja && <Link to="/caja" className="pos__abrir-caja">Abrir caja</Link>}
        </div>
      )}

      <div className="pos__layout">
        <section className="pos__catalogo" aria-label="Productos">
          <BuscadorPos ref={buscador} onAgregar={agregar} cantidadEnCarrito={cantidadEnCarrito} />
          {!carrito.lineas.length && (
            <div className="pos__bienvenida">
              <Icon nombre="scan" tamano={40} />
              <p>Escanea un producto o escribe para buscarlo</p>
              <ul className="pos__atajos">
                <li><kbd>F2</kbd> Buscar</li>
                <li><kbd>F4</kbd> Cliente</li>
                <li><kbd>F8</kbd> Cobrar</li>
                <li><kbd>Supr</kbd> Quitar el último</li>
              </ul>
            </div>
          )}
        </section>

        <aside className={cx('pos__carrito', carritoMovil && 'pos__carrito--abierto')} aria-label="Carrito">
          <div className="pos__carrito-cabecera">
            <h2>Venta actual</h2>
            <div className="pos__carrito-botones">
              {carrito.lineas.length > 0 && <Button variante="ghost" tamano="sm" icono="trash" onClick={() => setVaciando(true)}>Vaciar</Button>}
              <Button variante="ghost" tamano="sm" icono="close" soloIcono aria-label="Cerrar carrito" className="pos__cerrar-movil" onClick={() => setCarritoMovil(false)} />
            </div>
          </div>

          <ClientePos
            cliente={carrito.cliente}
            abierto={clienteAbierto}
            onAbrir={() => setClienteAbierto(true)}
            onCerrar={() => setClienteAbierto(false)}
            onCambiar={cambiarCliente}
          />

          {carrito.lineas.length === 0 ? (
            <EmptyState compacto icono="cart" titulo="Carrito vacío" descripcion="Los productos que agregues aparecen aquí" />
          ) : (
            <ul className="pos__lineas">
              {carrito.lineas.map((linea) => (
                <LineaCarrito
                  key={linea.producto.id}
                  linea={linea}
                  puedeDescuentos={puede.descuentos}
                  onCambiar={(cambios) => carrito.cambiar(linea.producto.id, cambios)}
                  onQuitar={() => carrito.quitar(linea.producto.id)}
                />
              ))}
            </ul>
          )}

          {carrito.lineas.length > 0 && (
            <Input placeholder="Nota para el comprobante (opcional)" aria-label="Nota de la venta" value={carrito.observaciones} onChange={(e) => carrito.ponerObservaciones(e.target.value)} maxLength={500} />
          )}

          <dl className="pos__totales">
            <div>
              <dt>{formatoNumero(totales.unidades)} unidad(es)</dt>
              <dd className="tabular">{formatoMoneda(totales.subtotal)}</dd>
            </div>
            {totales.descuento > 0 && (
              <div className="pos__descuento">
                <dt>Descuento</dt>
                <dd className="tabular">− {formatoMoneda(totales.descuento)}</dd>
              </div>
            )}
            {totales.iva > 0 && (
              <div className="pos__iva">
                <dt>IVA incluido</dt>
                <dd className="tabular">{formatoMoneda(totales.iva)}</dd>
              </div>
            )}
            <div className="pos__total">
              <dt>Total</dt>
              <dd className="tabular">{formatoMoneda(Math.round(totalAnimado))}</dd>
            </div>
          </dl>

          <Button tamano="lg" icono="wallet" anchoCompleto onClick={() => abrirCobro()} disabled={!carrito.lineas.length || totales.problemas} className="pos__cobrar">
            Cobrar <kbd>F8</kbd>
          </Button>
        </aside>

        {/* Celular: barra fija con el total que abre el carrito */}
        <div className="pos__barra-movil">
          <button type="button" className="pos__ver-carrito" onClick={() => setCarritoMovil(true)}>
            <Icon nombre="cart" tamano={20} />
            <span>{carrito.lineas.length} producto(s)</span>
            <strong className="tabular">{formatoMoneda(totales.total)}</strong>
          </button>
          <Button icono="wallet" onClick={() => abrirCobro()} disabled={!carrito.lineas.length || totales.problemas}>Cobrar</Button>
        </div>
      </div>

      <CobroModal
        key={cobro.apertura}
        abierto={cobro.abierto}
        tipoInicial={cobro.tipoInicial}
        total={totales.total}
        cliente={carrito.cliente}
        metodos={metodos}
        cajaAbierta={caja.abierta}
        puedeCredito={puede.credito}
        onEscogerCliente={escogerClienteParaCredito}
        onClose={() => setCobro((c) => ({ ...c, abierto: false }))}
        onCobrar={cobrar}
      />

      <ConfirmDialog
        abierto={vaciando}
        titulo="¿Vaciar el carrito?"
        mensaje="Se quitan todos los productos y el cliente de esta venta."
        textoConfirmar="Sí, vaciar"
        onConfirm={() => {
          carrito.vaciar();
          setVaciando(false);
          enfocarBuscador();
        }}
        onCancel={() => setVaciando(false)}
      />

      <CheckExito
        visible={Boolean(check)}
        titulo="¡Venta registrada!"
        detalle={check && (check.cambio > 0 ? `Cambio: ${formatoMoneda(check.cambio)}` : `${check.numero} · ${formatoMoneda(check.total)}`)}
      />
      <VentaExitosa venta={vendida} formatoComprobante="tirilla" onNuevaVenta={nuevaVenta} />
    </div>
  );
}

export default PosPage;
