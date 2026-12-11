import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Table from '../../../components/Table/Table';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import SemaforoCuenta from '../../compras/components/SemaforoCuenta/SemaforoCuenta';
import ProgresoPago from '../../compras/components/ProgresoPago/ProgresoPago';
import ReciboDetalleModal from '../components/ReciboDetalleModal/ReciboDetalleModal';
import FlujoAbono from '../components/FlujoAbono/FlujoAbono';
import { obtenerCuentaCobrar } from '../services/cartera.service';
import { useAbono } from '../hooks/useAbono';
import { useAuth } from '../../../hooks/useAuth';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda } from '../../../utils/formatoMoneda';
import { formatearFecha, formatearFechaHora, formatearFechaLarga } from '../../../utils/fechas';
import { cx } from '../../../utils/clases';
import './CuentaCobrarPage.css';
import Icon from '../../../components/Icon/Icon';
import AnularModal from '../../compras/components/AnularModal/AnularModal';
import { anularDeuda } from '../services/cartera.service';
import { useToast } from '../../../hooks/useToast';
import { esDeudaManual, origenCuenta } from '../utils/origenCuenta';

/**
 * Detalle de una cuenta por cobrar: de qué venta y cliente, cuándo vence, cuánto se ha pagado
 * (barra de progreso) y los abonos con su recibo. Se abona desde aquí y, al tocar un abono,
 * se ve (o se anula) su recibo.
 */
function CuentaCobrarPage() {
  const { id } = useParams();
  const { tienePermiso } = useAuth();
  const puede = {
    abonar: tienePermiso(PERMISOS.CARTERA_ABONAR),
    verVentas: tienePermiso([PERMISOS.VENTAS_VER, PERMISOS.VENTAS_VER_TODAS]),
    anularDeuda: tienePermiso(PERMISOS.CARTERA_ANULAR_DEUDA)
  };
  const toast = useToast();
  const [anulando, setAnulando] = useState({ abierto: false, apertura: 0 });

  const [carga, setCarga] = useState({ cargando: true, cuenta: null, error: null });
  const [version, setVersion] = useState(0);
  const [reciboAbierto, setReciboAbierto] = useState(null);

  useEffect(() => {
    let vigente = true;
    obtenerCuentaCobrar(id)
      .then((cuenta) => vigente && setCarga({ cargando: false, cuenta, error: null }))
      .catch((error) => vigente && setCarga({ cargando: false, cuenta: null, error }));
    return () => {
      vigente = false;
    };
  }, [id, version]);

  const recargar = () => setVersion((v) => v + 1);
  const abono = useAbono({ onRegistrado: recargar });
  const { cargando, cuenta, error } = carga;

  if (error) {
    return (
      <div className="cuenta-cobrar">
        <PageHeader titulo="Cuenta por cobrar" volverA="/cartera" />
        <EmptyState
          variante="error"
          titulo={error.status === 404 ? 'Esta cuenta no existe' : undefined}
          descripcion={error.message}
          onReintentar={error.status === 404 ? undefined : recargar}
        />
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="cuenta-cobrar">
        <Skeleton ancho="40%" alto="2rem" />
        <Skeleton forma="rectangulo" alto="10rem" />
        <Skeleton forma="rectangulo" alto="12rem" />
      </div>
    );
  }

  const abierta = ['pendiente', 'parcial'].includes(cuenta.estado);
  const anulado = (a) => a.estado === 'anulado';
  const manual = esDeudaManual(cuenta);
  const origen = origenCuenta(cuenta);
  // Una deuda manual se anula solo si nadie le ha abonado
  const puedeAnular = manual && puede.anularDeuda && cuenta.estado === 'pendiente' && !(cuenta.abonos ?? []).some((a) => !anulado(a));

  const confirmarAnulacion = async (motivo) => {
    try {
      const { mensaje } = await anularDeuda(cuenta.id, motivo);
      toast.exito(mensaje);
      setAnulando((a) => ({ ...a, abierto: false }));
      recargar();
    } catch (error) {
      toast.error(error.message, { titulo: 'No se anuló la deuda' });
    }
  };

  const columnas = [
    {
      clave: 'recibo',
      titulo: 'Recibo',
      principal: true,
      render: (a) => (
        <span className="cuenta-cobrar__recibo">
          <strong className={cx(anulado(a) && 'cuenta-cobrar__tachado')}>{a.numero}</strong>
          <small>{formatearFechaHora(a.createdAt)}</small>
        </span>
      )
    },
    { clave: 'metodo', titulo: 'Medio', render: (a) => `${a.metodoPago?.nombre ?? ''}${a.referencia ? ` · ${a.referencia}` : ''}` },
    { clave: 'usuario', titulo: 'Recibió', ocultarEnMovil: true, render: (a) => a.usuario?.nombre ?? '—' },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (a) => (anulado(a) ? <Badge variante="neutral">Anulado</Badge> : <span className="tabular cuenta-cobrar__dejo">Dejó {formatoMoneda(a.saldoDespues)}</span>)
    },
    { clave: 'valor', titulo: 'Abono', alinear: 'derecha', render: (a) => <strong className={cx('tabular', anulado(a) && 'cuenta-cobrar__tachado')}>{formatoMoneda(a.valor)}</strong> }
  ];

  return (
    <div className="cuenta-cobrar">
      <PageHeader
        titulo={`Cuenta de ${cuenta.cliente?.nombre}`}
        descripcion={`${origen.titulo} ${origen.numero} · ${formatearFecha(origen.fecha)}`}
        volverA={`/cartera/clientes/${cuenta.clienteId}`}
        acciones={(puedeAnular || (puede.abonar && abierta)) && (
          <>
            {puedeAnular && <Button variante="danger" icono="close" onClick={() => setAnulando((a) => ({ abierto: true, apertura: a.apertura + 1 }))}>Anular deuda</Button>}
            {puede.abonar && abierta && <Button icono="wallet" onClick={() => abono.abrir({ cuenta })}>Registrar abono</Button>}
          </>
        )}
      />

      <section className="cuenta-cobrar__hero">
        <div className="cuenta-cobrar__saldo">
          {manual && <Badge variante="accent">Deuda manual</Badge>}
          <span>{cuenta.estado === 'pagada' ? 'Pagada' : cuenta.estado === 'anulada' ? 'Anulada' : 'Saldo pendiente'}</span>
          <strong className="tabular">{formatoMoneda(cuenta.saldo)}</strong>
          <SemaforoCuenta cuenta={cuenta} />
        </div>
        <dl className="cuenta-cobrar__datos">
          <div>
            <dt>Vence</dt>
            <dd>{formatearFechaLarga(cuenta.fechaVencimiento)} ({cuenta.plazoDias} días)</dd>
          </div>
          <div>
            <dt>{manual ? 'Total de la deuda' : 'Total de la venta'}</dt>
            <dd className="tabular">{formatoMoneda(cuenta.total)}</dd>
          </div>
          {manual ? (
            <>
              <div className="cuenta-cobrar__dato-ancho">
                <dt>Concepto</dt>
                <dd>{cuenta.concepto}</dd>
              </div>
              <div>
                <dt>Registró</dt>
                <dd>{cuenta.creador?.nombre ?? '—'}</dd>
              </div>
              <div>
                <dt>Salió de la caja</dt>
                <dd>{cuenta.turnoCajaId ? 'Sí, en efectivo' : 'No'}</dd>
              </div>
            </>
          ) : (
            <>
              <div>
                <dt>Abono inicial</dt>
                <dd className="tabular">{formatoMoneda(cuenta.abonoInicial)}</dd>
              </div>
              <div>
                <dt>Vendedor</dt>
                <dd>{cuenta.venta?.vendedor?.nombre ?? '—'}</dd>
              </div>
            </>
          )}
        </dl>
        {cuenta.observaciones && <p className="cuenta-cobrar__observaciones"><Icon nombre="info" tamano={14} /> {cuenta.observaciones}</p>}
        {cuenta.estado !== 'anulada' && <ProgresoPago total={cuenta.total} saldo={cuenta.saldo} />}
        <p className="cuenta-cobrar__enlaces">
          {puede.verVentas && cuenta.ventaId && <Link to={`/ventas/${cuenta.ventaId}`}>Ver la venta</Link>}
          <Link to={`/cartera/clientes/${cuenta.clienteId}`}>Estado de cuenta del cliente</Link>
        </p>
      </section>

      <Card titulo="Abonos" sinPadding>
        <Table
          columnas={columnas}
          datos={cuenta.abonos ?? []}
          onFilaClick={(a) => setReciboAbierto(a.numero)}
          vacio={{ icono: 'wallet', titulo: 'Sin abonos', descripcion: cuenta.abonoInicial > 0 ? 'Solo tiene el abono inicial que dio en la venta' : `El cliente todavía no ha abonado a esta ${manual ? 'deuda' : 'venta'}` }}
        />
      </Card>

      <ReciboDetalleModal numero={reciboAbierto} onClose={() => setReciboAbierto(null)} onAnulado={recargar} />
      <FlujoAbono abono={abono} />

      <AnularModal
        key={anulando.apertura}
        abierto={anulando.abierto}
        titulo={`¿Anular la deuda ${cuenta.numero}?`}
        advertencia={`${cuenta.cliente?.nombre} ya no deberá ${formatoMoneda(cuenta.total)}.${cuenta.turnoCajaId ? ' El dinero vuelve a entrar a la caja abierta.' : ''} La deuda queda en el historial como anulada.`}
        textoConfirmar="Sí, anular deuda"
        onClose={() => setAnulando((a) => ({ ...a, abierto: false }))}
        onAnular={confirmarAnulacion}
      />
    </div>
  );
}

export default CuentaCobrarPage;
