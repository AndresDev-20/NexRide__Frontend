import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Icon from '../../../components/Icon/Icon';
import Table from '../../../components/Table/Table';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import SemaforoCuenta from '../../compras/components/SemaforoCuenta/SemaforoCuenta';
import AnularModal from '../../compras/components/AnularModal/AnularModal';
import ComprobanteAcciones from '../components/ComprobanteAcciones/ComprobanteAcciones';
import { obtenerVenta, anularVenta } from '../services/ventas.service';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero, formatoPorcentaje } from '../../../utils/formatoMoneda';
import { formatearFecha, formatearFechaHora } from '../../../utils/fechas';
import './VentaDetallePage.css';

/**
 * Detalle de una venta: cliente, vendedor, turno, productos (precio y descuento), totales,
 * pagos con el cambio, cuenta por cobrar y el comprobante para ver, imprimir o enviar.
 * Anular pide motivo; si no se puede (caja cerrada con efectivo, abonos) se muestra el porqué.
 */
function VentaDetallePage() {
  const { id } = useParams();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = { anular: tienePermiso(PERMISOS.VENTAS_ANULAR), clientes: tienePermiso(PERMISOS.CLIENTES_VER) };

  const [carga, setCarga] = useState({ cargando: true, venta: null, error: null });
  const [version, setVersion] = useState(0);
  const [anular, setAnular] = useState({ abierto: false, apertura: 0 });
  const [bloqueo, setBloqueo] = useState(null);

  useEffect(() => {
    let vigente = true;
    obtenerVenta(id)
      .then((venta) => vigente && setCarga({ cargando: false, venta, error: null }))
      .catch((error) => vigente && setCarga({ cargando: false, venta: null, error }));
    return () => {
      vigente = false;
    };
  }, [id, version]);

  const { cargando, venta, error } = carga;

  const ejecutarAnulacion = async (motivo) => {
    try {
      const anulada = await anularVenta(venta.id, motivo);
      setCarga((c) => ({ ...c, venta: anulada }));
      setAnular((a) => ({ ...a, abierto: false }));
      setBloqueo(null);
      toast.exito('El stock volvió al inventario y el efectivo salió de la caja', { titulo: `Venta ${anulada.numero} anulada` });
    } catch (err) {
      setAnular((a) => ({ ...a, abierto: false }));
      if (err.status === 409) setBloqueo(err.message);
      else toast.error(err.message);
    }
  };

  if (error) {
    return (
      <div className="venta-detalle">
        <PageHeader titulo="Venta" volverA="/ventas" />
        <EmptyState variante="error" titulo={error.status === 404 ? 'Esta venta no existe' : undefined} descripcion={error.message} onReintentar={error.status === 404 ? undefined : () => setVersion((v) => v + 1)} />
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="venta-detalle">
        <Skeleton ancho="40%" alto="2rem" />
        <Skeleton forma="rectangulo" alto="8rem" />
        <Skeleton forma="rectangulo" alto="16rem" />
      </div>
    );
  }

  const anulada = venta.estado === 'anulada';
  const efectivo = venta.pagos.filter((p) => p.metodoPago?.afectaCaja).reduce((s, p) => s + p.valor, 0);

  const columnas = [
    {
      clave: 'producto',
      titulo: 'Producto',
      principal: true,
      render: (d) => (
        <Link to={`/inventario/productos/${d.productoId}`} className="venta-detalle__producto" onClick={(e) => e.stopPropagation()}>
          {d.descripcion}
        </Link>
      )
    },
    { clave: 'cantidad', titulo: 'Cant.', alinear: 'derecha', render: (d) => <span className="tabular">{formatoNumero(d.cantidad)}</span> },
    {
      clave: 'precio',
      titulo: 'Precio',
      alinear: 'derecha',
      render: (d) => (
        <span className="venta-detalle__precio tabular">
          {formatoMoneda(d.precioUnitario)}
          {d.precioUnitario !== d.precioLista && <s>{formatoMoneda(d.precioLista)}</s>}
        </span>
      )
    },
    { clave: 'descuento', titulo: 'Desc.', alinear: 'derecha', ocultarEnMovil: true, render: (d) => (d.descuento ? <span className="tabular">{formatoMoneda(d.descuento)}</span> : '—') },
    { clave: 'iva', titulo: 'IVA', alinear: 'derecha', ocultarEnMovil: true, render: (d) => (d.ivaPorcentaje ? formatoPorcentaje(d.ivaPorcentaje, 2) : '—') },
    { clave: 'total', titulo: 'Total', alinear: 'derecha', render: (d) => <strong className="tabular">{formatoMoneda(d.total)}</strong> }
  ];

  return (
    <div className="venta-detalle">
      <PageHeader
        titulo={`Venta ${venta.numero}`}
        descripcion={formatearFechaHora(venta.fecha)}
        volverA="/ventas"
        acciones={puede.anular && !anulada && (
          <Button variante="danger" icono="close" onClick={() => setAnular((a) => ({ abierto: true, apertura: a.apertura + 1 }))}>Anular venta</Button>
        )}
      />

      {anulada && (
        <div className="venta-detalle__anulada" role="status">
          <Icon nombre="alert-circle" tamano={20} />
          <span><strong>Venta anulada</strong> el {formatearFechaHora(venta.anuladaEn)} por {venta.anulador?.nombre ?? '—'}. Motivo: {venta.motivoAnulacion}</span>
        </div>
      )}

      {bloqueo && (
        <div className="venta-detalle__bloqueo" role="alert">
          <Icon nombre="alert-triangle" tamano={20} />
          <span>
            <strong>No se pudo anular.</strong> {bloqueo}
            {/caja/i.test(bloqueo) && <> <Link to="/caja">Ir a la caja</Link></>}
          </span>
          <Button variante="ghost" tamano="sm" icono="close" soloIcono aria-label="Cerrar aviso" onClick={() => setBloqueo(null)} />
        </div>
      )}

      <dl className="venta-detalle__info">
        <div>
          <dt>Cliente</dt>
          <dd>
            {puede.clientes && !venta.cliente?.esSistema ? <Link to={`/clientes/${venta.cliente.id}`}>{venta.cliente.nombre}</Link> : venta.cliente?.nombre}
            {!venta.cliente?.esSistema && <small>{venta.cliente?.tipoDocumento} {venta.cliente?.documento}</small>}
          </dd>
        </div>
        <div>
          <dt>Vendedor</dt>
          <dd>{venta.vendedor?.nombre}</dd>
        </div>
        <div>
          <dt>Pago</dt>
          <dd>{venta.tipo === 'credito' ? <Badge variante="accent">Crédito</Badge> : <Badge variante="info">Contado</Badge>}</dd>
        </div>
        <div>
          <dt>Caja</dt>
          <dd>{venta.turno ? `${venta.turno.caja?.nombre} · turno ${venta.turno.id}` : 'Sin efectivo'}</dd>
        </div>
      </dl>
      {venta.observaciones && <p className="venta-detalle__nota">Nota: {venta.observaciones}</p>}

      <div className="venta-detalle__grid">
        <Card titulo="Productos" sinPadding>
          <Table columnas={columnas} datos={venta.detalles} />
        </Card>

        <div className="venta-detalle__lateral">
          <Card titulo="Totales y pagos">
            <dl className="venta-detalle__totales">
              <div><dt>Subtotal</dt><dd className="tabular">{formatoMoneda(venta.subtotal)}</dd></div>
              {venta.descuento > 0 && <div className="venta-detalle__descuento"><dt>Descuento</dt><dd className="tabular">− {formatoMoneda(venta.descuento)}</dd></div>}
              <div className="venta-detalle__total"><dt>Total</dt><dd className="tabular">{formatoMoneda(venta.total)}</dd></div>
              {venta.iva > 0 && <div className="venta-detalle__iva"><dt>IVA incluido</dt><dd className="tabular">{formatoMoneda(venta.iva)}</dd></div>}
            </dl>
            <ul className="venta-detalle__pagos">
              {venta.pagos.map((p) => (
                <li key={p.id}>
                  <span>{p.metodoPago?.nombre}{p.referencia ? <small> · {p.referencia}</small> : null}</span>
                  <strong className="tabular">{formatoMoneda(p.valor)}</strong>
                </li>
              ))}
              {venta.cambio > 0 && (
                <li className="venta-detalle__cambio">
                  <span>Recibió {formatoMoneda(venta.recibido)} · cambio</span>
                  <strong className="tabular">{formatoMoneda(venta.cambio)}</strong>
                </li>
              )}
              {!venta.pagos.length && <li className="venta-detalle__sin-pagos">Sin pagos (todo a crédito)</li>}
            </ul>
          </Card>

          {venta.cuentaPorCobrar && (
            <Card titulo="Cuenta por cobrar" acciones={<SemaforoCuenta cuenta={venta.cuentaPorCobrar} />}>
              <p className="venta-detalle__cuenta">
                Saldo <strong className="tabular">{formatoMoneda(venta.cuentaPorCobrar.saldo)}</strong> de {formatoMoneda(venta.cuentaPorCobrar.total)}
                <br />Vence el {formatearFecha(venta.cuentaPorCobrar.fechaVencimiento)} ({venta.cuentaPorCobrar.plazoDias} días)
              </p>
            </Card>
          )}
        </div>
      </div>

      <Card titulo="Comprobante">
        <ComprobanteAcciones venta={venta} formatoInicial="carta" />
      </Card>

      <AnularModal
        key={anular.apertura}
        abierto={anular.abierto}
        titulo={`¿Anular la venta ${venta.numero}?`}
        advertencia={`Los productos vuelven al inventario${efectivo > 0 ? ` y salen ${formatoMoneda(efectivo)} de la caja abierta` : ''}.${venta.cuentaPorCobrar ? ' La cuenta por cobrar también se anula.' : ''} No se puede deshacer.`}
        textoConfirmar="Sí, anular venta"
        onClose={() => setAnular((a) => ({ ...a, abierto: false }))}
        onAnular={ejecutarAnulacion}
      />
    </div>
  );
}

export default VentaDetallePage;
