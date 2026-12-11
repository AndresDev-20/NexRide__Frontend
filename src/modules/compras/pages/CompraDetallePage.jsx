import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import BotonHistorial from '../../administracion/components/BotonHistorial/BotonHistorial';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Icon from '../../../components/Icon/Icon';
import Table from '../../../components/Table/Table';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import SemaforoCuenta from '../components/SemaforoCuenta/SemaforoCuenta';
import ProgresoPago from '../components/ProgresoPago/ProgresoPago';
import TablaPagos from '../components/TablaPagos/TablaPagos';
import AnularModal from '../components/AnularModal/AnularModal';
import ResumenCompra from '../components/ResumenCompra/ResumenCompra';
import { obtenerCompra, anularCompra } from '../services/compras.service';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero, formatoPorcentaje } from '../../../utils/formatoMoneda';
import { formatearFecha, formatearFechaHora } from '../../../utils/fechas';
import { cantidadDetalle, presentacionDetalle } from '../../inventario/utils/presentaciones';
import './CompraDetallePage.css';

/**
 * Detalle de una compra: proveedor, factura, quién la registró, las líneas con su costo neto y
 * el cambio de precio, los totales y, si es a crédito, la cuenta por pagar con sus pagos.
 * Anular pide motivo; si el backend no deja (falta stock o hay pagos), se muestra el porqué.
 */
function CompraDetallePage() {
  const { id } = useParams();
  const navegar = useNavigate();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = {
    anular: tienePermiso(PERMISOS.COMPRAS_ANULAR),
    verCuentas: tienePermiso(PERMISOS.CUENTAS_PAGAR_VER),
    verProveedores: tienePermiso(PERMISOS.PROVEEDORES_VER)
  };

  const [carga, setCarga] = useState({ cargando: true, compra: null, error: null });
  const [version, setVersion] = useState(0);
  const [anular, setAnular] = useState({ abierto: false, apertura: 0 });
  const [bloqueo, setBloqueo] = useState(null);

  useEffect(() => {
    let vigente = true;
    obtenerCompra(id)
      .then((compra) => vigente && setCarga({ cargando: false, compra, error: null }))
      .catch((error) => vigente && setCarga({ cargando: false, compra: null, error }));
    return () => {
      vigente = false;
    };
  }, [id, version]);

  const { cargando, compra, error } = carga;

  const ejecutarAnulacion = async (motivo) => {
    try {
      const anulada = await anularCompra(compra.id, motivo);
      setCarga((c) => ({ ...c, compra: anulada }));
      setAnular((a) => ({ ...a, abierto: false }));
      setBloqueo(null);
      toast.exito('El stock y el costo promedio de los productos se revirtieron', { titulo: `Compra ${anulada.numero} anulada` });
    } catch (err) {
      setAnular((a) => ({ ...a, abierto: false }));
      // 409: falta stock o tiene pagos. Se muestra en la página para que se entienda qué hacer
      if (err.status === 409) setBloqueo(err.message);
      else toast.error(err.message);
    }
  };

  if (error) {
    return (
      <div className="compra-detalle">
        <PageHeader titulo="Compra" volverA="/compras" />
        <EmptyState
          variante="error"
          titulo={error.status === 404 ? 'Esta compra no existe' : undefined}
          descripcion={error.message}
          onReintentar={error.status === 404 ? undefined : () => setVersion((v) => v + 1)}
        />
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="compra-detalle">
        <Skeleton ancho="40%" alto="2rem" />
        <Skeleton forma="rectangulo" alto="8rem" />
        <Skeleton forma="rectangulo" alto="16rem" />
      </div>
    );
  }

  const anulada = compra.estado === 'anulada';
  const cuenta = compra.cuentaPorPagar;
  const pagosActivos = cuenta?.pagos?.filter((p) => p.estado === 'activo').length ?? 0;
  const unidades = compra.detalles.reduce((suma, d) => suma + d.cantidad, 0);

  const columnas = [
    {
      clave: 'producto',
      titulo: 'Producto',
      principal: true,
      render: (d) => (
        <Link to={`/inventario/productos/${d.producto?.id}`} className="compra-detalle__producto" onClick={(e) => e.stopPropagation()}>
          {d.producto?.nombre}
          <small>Ref. {d.producto?.referencia}</small>
        </Link>
      )
    },
    { clave: 'cantidad', titulo: 'Cant.', alinear: 'derecha', render: (d) => (
      <span className="tabular compra-detalle__cantidad">
        {formatoNumero(cantidadDetalle(d))}
        {presentacionDetalle(d) && <small>{presentacionDetalle(d)}</small>}
      </span>
    ) },
    { clave: 'costoUnitario', titulo: 'Costo', alinear: 'derecha', render: (d) => <span className="tabular">{formatoMoneda(d.costoUnitario)}</span> },
    { clave: 'descuento', titulo: 'Desc.', alinear: 'derecha', ocultarEnMovil: true, render: (d) => (d.descuento ? <span className="tabular">{formatoMoneda(d.descuento)}</span> : '—') },
    { clave: 'iva', titulo: 'IVA', alinear: 'derecha', ocultarEnMovil: true, render: (d) => (d.ivaPorcentaje ? formatoPorcentaje(d.ivaPorcentaje, 2) : '—') },
    { clave: 'costoNeto', titulo: 'Costo neto', alinear: 'derecha', ocultarEnMovil: true, render: (d) => <span className="tabular">{formatoMoneda(d.costoNeto)}</span> },
    {
      clave: 'precio',
      titulo: 'Precio venta',
      alinear: 'derecha',
      ocultarEnMovil: true,
      render: (d) => (d.precioVentaNuevo !== null
        ? <span className="compra-detalle__precio tabular">{formatoMoneda(d.precioVentaAnterior)} <Icon nombre="chevron-right" tamano={12} /> <b>{formatoMoneda(d.precioVentaNuevo)}</b></span>
        : <span className="compra-detalle__muted">Sin cambio</span>)
    },
    { clave: 'total', titulo: 'Total', alinear: 'derecha', render: (d) => <strong className="tabular">{formatoMoneda(d.total)}</strong> }
  ];

  return (
    <div className="compra-detalle">
      <PageHeader
        titulo={`Compra ${compra.numero}`}
        descripcion={`${formatearFecha(compra.fecha)} · ${compra.proveedor?.nombre}`}
        volverA="/compras"
        acciones={(
          <>
            <BotonHistorial entidad="compras" id={compra.id} />
            {puede.anular && !anulada && (
              <Button variante="danger" icono="close" onClick={() => setAnular((a) => ({ abierto: true, apertura: a.apertura + 1 }))}>Anular compra</Button>
            )}
          </>
        )}
      />

      {anulada && (
        <div className="compra-detalle__anulada" role="status">
          <Icon nombre="alert-circle" tamano={20} />
          <span>
            <strong>Compra anulada</strong> el {formatearFechaHora(compra.anuladaEn)} por {compra.anulador?.nombre ?? '—'}.
            <br />Motivo: {compra.motivoAnulacion}
          </span>
        </div>
      )}

      {bloqueo && (
        <div className="compra-detalle__bloqueo" role="alert">
          <Icon nombre="alert-triangle" tamano={20} />
          <span>
            <strong>No se pudo anular.</strong> {bloqueo}
            {cuenta && pagosActivos > 0 && puede.verCuentas && (
              <> <Link to={`/compras/cuentas-por-pagar/${cuenta.id}`}>Ir a la cuenta por pagar</Link></>
            )}
          </span>
          <Button variante="ghost" tamano="sm" icono="close" soloIcono aria-label="Cerrar aviso" onClick={() => setBloqueo(null)} />
        </div>
      )}

      <section className="compra-detalle__info">
        <dl className="compra-detalle__datos">
          <div>
            <dt>Proveedor</dt>
            <dd>
              {puede.verProveedores
                ? <Link to={`/compras/proveedores/${compra.proveedor?.id}`}>{compra.proveedor?.nombre}</Link>
                : compra.proveedor?.nombre}
              <small>NIT {compra.proveedor?.nit}</small>
            </dd>
          </div>
          <div>
            <dt>Factura del proveedor</dt>
            <dd>{compra.facturaProveedor || '—'}</dd>
          </div>
          <div>
            <dt>Pago</dt>
            <dd>
              {compra.tipo === 'credito'
                ? <Badge variante="accent">Crédito</Badge>
                : <Badge variante="info">Contado · {compra.metodoPago?.nombre}</Badge>}
            </dd>
          </div>
          <div>
            <dt>Registró</dt>
            <dd>{compra.usuario?.nombre ?? '—'}<small>{formatearFechaHora(compra.createdAt)}</small></dd>
          </div>
        </dl>
        {compra.notas && <p className="compra-detalle__notas">{compra.notas}</p>}
      </section>

      <div className="compra-detalle__grid">
        <Card titulo="Productos" sinPadding>
          <Table columnas={columnas} datos={compra.detalles} compacta />
        </Card>

        <div className="compra-detalle__lateral">
          <Card titulo="Totales">
            <ResumenCompra totales={compra} lineas={compra.detalles.length} unidades={unidades} />
          </Card>

          {cuenta && (
            <Card
              titulo="Cuenta por pagar"
              acciones={<SemaforoCuenta cuenta={cuenta} />}
              pie={puede.verCuentas && (
                <Button variante="secondary" anchoCompleto onClick={() => navegar(`/compras/cuentas-por-pagar/${cuenta.id}`)}>
                  {cuenta.estado === 'pendiente' || cuenta.estado === 'parcial' ? 'Ver cuenta y registrar pagos' : 'Ver cuenta'}
                </Button>
              )}
            >
              <div className="compra-detalle__cuenta">
                <p>Vence el <strong>{formatearFecha(cuenta.fechaVencimiento)}</strong> · Saldo <strong className="tabular">{formatoMoneda(cuenta.saldo)}</strong></p>
                {cuenta.estado !== 'anulada' && <ProgresoPago total={cuenta.total} saldo={cuenta.saldo} />}
              </div>
            </Card>
          )}
        </div>
      </div>

      {cuenta && cuenta.pagos?.length > 0 && (
        <Card titulo="Pagos" sinPadding>
          <TablaPagos pagos={cuenta.pagos} />
        </Card>
      )}

      <AnularModal
        key={anular.apertura}
        abierto={anular.abierto}
        titulo={`¿Anular la compra ${compra.numero}?`}
        advertencia={`Se sacan del inventario las ${formatoNumero(unidades)} unidades y el costo promedio vuelve a como estaba. ${cuenta ? 'La cuenta por pagar también se anula. ' : ''}No se puede deshacer.`}
        textoConfirmar="Sí, anular compra"
        onClose={() => setAnular((a) => ({ ...a, abierto: false }))}
        onAnular={ejecutarAnulacion}
      />
    </div>
  );
}

export default CompraDetallePage;
