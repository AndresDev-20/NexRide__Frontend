import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import BotonHistorial from '../../administracion/components/BotonHistorial/BotonHistorial';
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
import { cantidadDetalle, presentacionDetalle } from '../../inventario/utils/presentaciones';
import './VentaDetallePage.css';
import Avatar from '../../../components/Avatar/Avatar';
import ProgresoPago from '../../compras/components/ProgresoPago/ProgresoPago';
import { useContador } from '../../../hooks/useContador';
import { cx } from '../../../utils/clases';

const TIPOS = {
  contado: { etiqueta: 'Contado', variante: 'info' },
  credito: { etiqueta: 'Crédito', variante: 'accent' },
  financiera: { etiqueta: 'Financiera', variante: 'primary' }
};

const COBRO_FINANCIERA = {
  pendiente: { etiqueta: 'Por cobrar', variante: 'warning' },
  recibido: { etiqueta: 'Pagado', variante: 'success' },
  anulado: { etiqueta: 'Anulado', variante: 'neutral' }
};

/**
 * Detalle de una venta: cliente, vendedor, turno, productos (precio y descuento), totales,
 * pagos con el cambio, cuenta por cobrar y el comprobante para ver, imprimir o enviar.
 * Anular pide motivo; si no se puede (caja cerrada con efectivo, abonos) se muestra el porqué.
 */
function VentaDetallePage() {
  const { id } = useParams();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = {
    anular: tienePermiso(PERMISOS.VENTAS_ANULAR),
    clientes: tienePermiso(PERMISOS.CLIENTES_VER),
    cartera: tienePermiso(PERMISOS.CARTERA_VER),
    cobrosFinanciera: tienePermiso([PERMISOS.FINANCIERAS_VER, PERMISOS.FINANCIERAS_COBROS])
  };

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
  const totalAnimado = useContador(venta ? (venta.financiacion?.totalCliente ?? venta.total) : 0);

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
  const unidades = venta.detalles.reduce((s, d) => s + Number(d.cantidad || 0), 0);
  const efectivo = venta.pagos.filter((p) => p.metodoPago?.afectaCaja).reduce((s, p) => s + p.valor, 0);
  const fin = venta.financiacion;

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
    { clave: 'cantidad', titulo: 'Cant.', alinear: 'derecha', render: (d) => (
      <span className="tabular venta-detalle__cantidad">
        {formatoNumero(cantidadDetalle(d))}
        {presentacionDetalle(d) && <small>{presentacionDetalle(d)}</small>}
      </span>
    ) },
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
        acciones={(
          <>
            <BotonHistorial entidad="ventas" id={venta.id} />
            {puede.anular && !anulada && (
              <Button variante="danger" icono="close" onClick={() => setAnular((a) => ({ abierto: true, apertura: a.apertura + 1 }))}>Anular venta</Button>
            )}
          </>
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

      <section className={cx('venta-detalle__hero', anulada && 'venta-detalle__hero--anulada')} aria-label="Resumen de la venta">
        <div className="venta-detalle__hero-total">
          <div className="venta-detalle__hero-etiquetas">
            <Badge variante={TIPOS[venta.tipo].variante}>{TIPOS[venta.tipo].etiqueta}</Badge>
            {anulada ? <Badge variante="neutral" punto>Anulada</Badge> : <Badge variante="success" punto>Registrada</Badge>}
          </div>
          <span className="venta-detalle__hero-label">{fin ? 'Total al cliente' : 'Total de la venta'}</span>
          <strong className="venta-detalle__hero-monto tabular">{formatoMoneda(totalAnimado)}</strong>
          <span className="venta-detalle__hero-sub">
            <Icon nombre="box" tamano={14} /> {formatoNumero(venta.detalles.length)} producto(s) · {formatoNumero(unidades)} unidad(es)
          </span>
        </div>

        <dl className="venta-detalle__hero-datos">
          <div className="venta-detalle__dato" style={{ '--stagger-index': 0 }}>
            <Avatar nombre={venta.cliente?.nombre ?? '?'} tamano="sm" />
            <span>
              <dt>Cliente</dt>
              <dd>
                {puede.clientes && !venta.cliente?.esSistema ? <Link to={`/clientes/${venta.cliente.id}`}>{venta.cliente.nombre}</Link> : venta.cliente?.nombre}
                {!venta.cliente?.esSistema && <small>{venta.cliente?.tipoDocumento} {venta.cliente?.documento}</small>}
              </dd>
            </span>
          </div>
          <div className="venta-detalle__dato" style={{ '--stagger-index': 1 }}>
            <Avatar nombre={venta.vendedor?.nombre ?? '?'} tamano="sm" />
            <span>
              <dt>Vendedor</dt>
              <dd>{venta.vendedor?.nombre}</dd>
            </span>
          </div>
          {venta.cajero && (
            <div className="venta-detalle__dato" style={{ '--stagger-index': 2 }}>
              <span className="venta-detalle__dato-icono"><Icon nombre="wallet" tamano={16} /></span>
              <span>
                <dt>Cobró</dt>
                <dd>
                  {venta.cajero.nombre}
                  {venta.pedido && <small>Pedido {venta.pedido.numero}</small>}
                </dd>
              </span>
            </div>
          )}
          <div className="venta-detalle__dato" style={{ '--stagger-index': 3 }}>
            <span className="venta-detalle__dato-icono"><Icon nombre="store" tamano={16} /></span>
            <span>
              <dt>Caja</dt>
              <dd>
                {venta.turno ? venta.turno.caja?.nombre : 'Sin efectivo'}
                {venta.turno && <small>Turno {venta.turno.id}</small>}
              </dd>
            </span>
          </div>
        </dl>
      </section>
      {venta.observaciones && <p className="venta-detalle__nota"><Icon nombre="info" tamano={15} /> {venta.observaciones}</p>}

      <div className="venta-detalle__grid">
        <Card titulo="Productos" acciones={<Badge variante="info">{formatoNumero(venta.detalles.length)}</Badge>} sinPadding className="venta-detalle__productos">
          <Table columnas={columnas} datos={venta.detalles} />
        </Card>

        <div className="venta-detalle__lateral">
          <Card titulo="Resumen" className="venta-detalle__resumen">
            <dl className="venta-detalle__totales">
              <div><dt>Subtotal</dt><dd className="tabular">{formatoMoneda(venta.subtotal)}</dd></div>
              {venta.descuento > 0 && <div className="venta-detalle__descuento"><dt>Descuento</dt><dd className="tabular">− {formatoMoneda(venta.descuento)}</dd></div>}
              {venta.iva > 0 && <div className="venta-detalle__iva"><dt>IVA incluido</dt><dd className="tabular">{formatoMoneda(venta.iva)}</dd></div>}
              {fin && <div className="venta-detalle__recargo"><dt>Recargo financiera ({formatoPorcentaje(fin.recargoPorcentaje, 2)})</dt><dd className="tabular">+ {formatoMoneda(fin.recargo)}</dd></div>}
            </dl>
            <div className="venta-detalle__total">
              <span>{fin ? 'Total cliente' : 'Total'}</span>
              <strong className="tabular">{formatoMoneda(fin ? fin.totalCliente : venta.total)}</strong>
            </div>

            <p className="venta-detalle__subtitulo">Pagos</p>
            <ul className="venta-detalle__pagos">
              {venta.pagos.map((p, i) => (
                <li key={p.id} className="cascade-item" style={{ '--stagger-index': i }}>
                  <span className="venta-detalle__pago-icono"><Icon nombre={p.metodoPago?.afectaCaja ? 'wallet' : 'credit-card'} tamano={16} /></span>
                  <span className="venta-detalle__pago-nombre">
                    {p.metodoPago?.nombre}
                    {p.referencia && <small>Ref. {p.referencia}</small>}
                  </span>
                  <strong className="tabular">{formatoMoneda(p.valor)}</strong>
                </li>
              ))}
              {venta.cambio > 0 && (
                <li className="venta-detalle__cambio">
                  <span className="venta-detalle__pago-icono"><Icon nombre="refresh" tamano={16} /></span>
                  <span className="venta-detalle__pago-nombre">Cambio<small>Recibió {formatoMoneda(venta.recibido)}</small></span>
                  <strong className="tabular">{formatoMoneda(venta.cambio)}</strong>
                </li>
              )}
              {!venta.pagos.length && (
                <li className="venta-detalle__sin-pagos">
                  <span className="venta-detalle__pago-icono"><Icon nombre="clock" tamano={16} /></span>
                  <span className="venta-detalle__pago-nombre">{fin ? 'Sin cuota inicial' : 'Sin pagos: todo a crédito'}</span>
                </li>
              )}
            </ul>
          </Card>

          {fin && (
            <Card titulo={`Financiera · ${fin.financiera?.nombre}`} acciones={<Badge variante={COBRO_FINANCIERA[fin.estadoCobro].variante} punto>{COBRO_FINANCIERA[fin.estadoCobro].etiqueta}</Badge>}>
              <dl className="venta-detalle__totales">
                <div><dt>Cuota inicial</dt><dd className="tabular">{formatoMoneda(fin.cuotaInicial)}</dd></div>
                <div className="venta-detalle__total"><dt>Pone la financiera</dt><dd className="tabular">{formatoMoneda(fin.valorFinanciado)}</dd></div>
                {fin.aprobacion && <div><dt>Aprobación</dt><dd>{fin.aprobacion}</dd></div>}
                {fin.estadoCobro === 'recibido' && (
                  <div><dt>Pagó el {formatearFecha(fin.recibidoEn)}</dt><dd className="tabular">{formatoMoneda(fin.valorRecibido)}</dd></div>
                )}
              </dl>
              {fin.cuotas?.length > 0 && (
                <>
                  <p className="venta-detalle__cuotas-titulo">{fin.numeroCuotas} cuota(s) del cliente con la financiera</p>
                  <ul className="venta-detalle__cuotas">
                    {fin.cuotas.map((c) => (
                      <li key={c.id}><span>Cuota {c.numero}</span><span>{formatearFecha(c.fecha)}</span><strong className="tabular">{formatoMoneda(c.valor)}</strong></li>
                    ))}
                  </ul>
                </>
              )}
              {puede.cobrosFinanciera && fin.estadoCobro !== 'anulado' && (
                <Link to={`/financieras/cobros?financieraId=${fin.financieraId}&estado=${fin.estadoCobro}`} className="venta-detalle__cartera">Ver cobros de esta financiera</Link>
              )}
            </Card>
          )}

          {venta.cuentaPorCobrar && (
            <Card titulo="Cuenta por cobrar" acciones={<SemaforoCuenta cuenta={venta.cuentaPorCobrar} />}>
              <div className="venta-detalle__cuenta">
                <span>Saldo pendiente</span>
                <strong className="tabular">{formatoMoneda(venta.cuentaPorCobrar.saldo)}</strong>
              </div>
              {venta.cuentaPorCobrar.estado !== 'anulada' && <ProgresoPago total={venta.cuentaPorCobrar.total} saldo={venta.cuentaPorCobrar.saldo} />}
              <p className="venta-detalle__vence">
                <Icon nombre="clock" tamano={14} /> Vence el {formatearFecha(venta.cuentaPorCobrar.fechaVencimiento)} · {venta.cuentaPorCobrar.plazoDias} días de plazo
              </p>
              {puede.cartera && venta.cuentaPorCobrar.estado !== 'anulada' && (
                <Link to={`/cartera/cuentas/${venta.cuentaPorCobrar.id}`} className="venta-detalle__cartera">Ver abonos en cartera <Icon nombre="chevron-right" tamano={14} /></Link>
              )}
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
        advertencia={`Los productos vuelven al inventario${efectivo > 0 ? ` y salen ${formatoMoneda(efectivo)} de la caja abierta` : ''}.${venta.cuentaPorCobrar ? ' La cuenta por cobrar también se anula.' : ''}${fin ? ' El cobro a la financiera queda anulado.' : ''} No se puede deshacer.`}
        textoConfirmar="Sí, anular venta"
        onClose={() => setAnular((a) => ({ ...a, abierto: false }))}
        onAnular={ejecutarAnulacion}
      />
    </div>
  );
}

export default VentaDetallePage;
