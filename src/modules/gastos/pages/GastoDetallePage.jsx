import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Switch from '../../../components/Switch/Switch';
import Table from '../../../components/Table/Table';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import CheckExito from '../../../components/CheckExito/CheckExito';
import SemaforoCuenta from '../../compras/components/SemaforoCuenta/SemaforoCuenta';
import AnularModal from '../../compras/components/AnularModal/AnularModal';
import GastoModal from '../components/GastoModal/GastoModal';
import PagoGastoModal from '../components/PagoGastoModal/PagoGastoModal';
import { obtenerGasto, anularGasto, eliminarGasto, cambiarRecurrencia } from '../services/gastos.service';
import { usePagoGasto } from '../hooks/usePagoGasto';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda } from '../../../utils/formatoMoneda';
import { formatearFecha, formatearFechaHora, formatearFechaLarga } from '../../../utils/fechas';
import { nombreDelMes } from '../utils/calendario';
import './GastoDetallePage.css';

const ESTADOS = {
  pagado: { variante: 'success', texto: 'Pagado' },
  anulado: { variante: 'neutral', texto: 'Anulado' }
};

/**
 * Detalle de un gasto: monto, semáforo, fechas, categoría, a quién se le paga y notas; el pago
 * (medio, referencia, si salió de la caja, quién lo pagó) o la anulación.
 * Si se repite cada mes: el interruptor para dejar de repetirlo y los meses que ya generó.
 * Acciones según el estado y los permisos: pagar, editar, eliminar (sin pagar) y anular (pagado).
 */
function GastoDetallePage() {
  const { id } = useParams();
  const navegar = useNavigate();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = {
    pagar: tienePermiso(PERMISOS.GASTOS_PAGAR),
    editar: tienePermiso(PERMISOS.GASTOS_EDITAR),
    eliminar: tienePermiso(PERMISOS.GASTOS_ELIMINAR),
    verCaja: tienePermiso([PERMISOS.CAJA_VER, PERMISOS.CAJA_HISTORIAL])
  };

  const [carga, setCarga] = useState({ id: null, gasto: null, error: null });
  const [version, setVersion] = useState(0);
  const [edicion, setEdicion] = useState({ abierto: false, apertura: 0 });
  const [anulando, setAnulando] = useState({ abierto: false, apertura: 0 });
  const [eliminando, setEliminando] = useState({ abierto: false, cargando: false });
  const [cambiandoRepeticion, setCambiandoRepeticion] = useState(false);

  useEffect(() => {
    let vigente = true;
    obtenerGasto(id)
      .then((gasto) => vigente && setCarga({ id, gasto, error: null }))
      .catch((error) => vigente && setCarga({ id, gasto: null, error }));
    return () => {
      vigente = false;
    };
  }, [id, version]);

  const recargar = () => setVersion((v) => v + 1);
  const pago = usePagoGasto({ onPagado: recargar });
  const { gasto, error } = carga;

  if (error) {
    return (
      <div className="gasto-detalle">
        <PageHeader titulo="Gasto" volverA="/gastos" />
        <EmptyState variante="error" titulo={error.status === 404 ? 'Este gasto no existe' : undefined} descripcion={error.message} onReintentar={error.status === 404 ? undefined : recargar} />
      </div>
    );
  }

  if (!gasto || carga.id !== id) {
    return (
      <div className="gasto-detalle">
        <Skeleton ancho="40%" alto="2rem" />
        <Skeleton forma="rectangulo" alto="10rem" />
        <Skeleton forma="rectangulo" alto="8rem" />
      </div>
    );
  }

  const abierto = ['pendiente', 'vencido'].includes(gasto.estado);
  const esModelo = !gasto.gastoOrigenId;

  const confirmarAnulacion = async (motivo) => {
    try {
      const { gasto: anulado, mensaje } = await anularGasto(gasto.id, motivo);
      setCarga((c) => ({ ...c, gasto: anulado }));
      setAnulando((a) => ({ ...a, abierto: false }));
      toast.exito(gasto.descripcion, { titulo: mensaje });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const confirmarEliminacion = async () => {
    setEliminando((e) => ({ ...e, cargando: true }));
    try {
      const mensaje = await eliminarGasto(gasto.id);
      toast.exito(gasto.descripcion, { titulo: mensaje });
      navegar('/gastos');
    } catch (err) {
      toast.error(err.message);
      setEliminando({ abierto: false, cargando: false });
    }
  };

  const alternarRepeticion = async (recurrente) => {
    setCambiandoRepeticion(true);
    try {
      const { gasto: actualizado, mensaje } = await cambiarRecurrencia(gasto.id, recurrente);
      setCarga((c) => ({ ...c, gasto: actualizado }));
      toast.exito(mensaje);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCambiandoRepeticion(false);
    }
  };

  const columnasGenerados = [
    { clave: 'periodo', titulo: 'Mes', principal: true, render: (g) => <strong>{nombreDelMes(g.periodo)}</strong> },
    { clave: 'vence', titulo: 'Vence', render: (g) => formatearFecha(g.fechaVencimiento) },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (g) => (ESTADOS[g.estado] ? <Badge variante={ESTADOS[g.estado].variante} punto>{ESTADOS[g.estado].texto}</Badge> : <SemaforoCuenta cuenta={g} corto />)
    },
    { clave: 'monto', titulo: 'Monto', alinear: 'derecha', render: (g) => <span className="tabular">{formatoMoneda(g.monto)}</span> }
  ];

  return (
    <div className="gasto-detalle">
      <PageHeader
        titulo={gasto.descripcion}
        descripcion={`${gasto.categoria?.nombre ?? ''}${gasto.beneficiario ? ` · ${gasto.beneficiario}` : ''}`}
        volverA="/gastos"
        acciones={(
          <>
            {abierto && puede.eliminar && <Button variante="ghost" icono="trash" onClick={() => setEliminando({ abierto: true, cargando: false })}>Eliminar</Button>}
            {gasto.estado === 'pagado' && puede.eliminar && <Button variante="ghost" icono="close" onClick={() => setAnulando((a) => ({ abierto: true, apertura: a.apertura + 1 }))}>Anular</Button>}
            {abierto && puede.editar && <Button variante="secondary" icono="edit" onClick={() => setEdicion((e) => ({ abierto: true, apertura: e.apertura + 1 }))}>Editar</Button>}
            {abierto && puede.pagar && <Button icono="wallet" onClick={() => pago.abrir(gasto)}>Pagar</Button>}
          </>
        )}
      />

      <section className="gasto-detalle__hero">
        <div className="gasto-detalle__monto">
          <span>{gasto.estado === 'pagado' ? 'Pagado' : gasto.estado === 'anulado' ? 'Anulado' : 'Por pagar'}</span>
          <strong className={gasto.estado === 'anulado' ? 'tabular gasto-detalle__tachado' : 'tabular'}>{formatoMoneda(gasto.monto)}</strong>
          {ESTADOS[gasto.estado] ? <Badge variante={ESTADOS[gasto.estado].variante} punto>{ESTADOS[gasto.estado].texto}</Badge> : <SemaforoCuenta cuenta={gasto} />}
        </div>
        <dl className="gasto-detalle__datos">
          <div>
            <dt>Vence</dt>
            <dd>{formatearFechaLarga(gasto.fechaVencimiento)}</dd>
          </div>
          <div>
            <dt>Fecha del gasto</dt>
            <dd>{formatearFecha(gasto.fecha)}</dd>
          </div>
          <div>
            <dt>Registró</dt>
            <dd>{gasto.usuario?.nombre ?? 'El sistema (gasto que se repite)'}</dd>
          </div>
        </dl>
        {gasto.notas && <p className="gasto-detalle__notas">{gasto.notas}</p>}
        {gasto.origen && (
          <p className="gasto-detalle__origen">
            Se generó de <Link to={`/gastos/${gasto.origen.id}`}>{gasto.origen.descripcion}</Link>, que se repite cada mes ({nombreDelMes(gasto.periodo)}).
          </p>
        )}
      </section>

      {gasto.estado === 'pagado' && (
        <Card titulo="Pago">
          <dl className="gasto-detalle__datos">
            <div>
              <dt>Fecha de pago</dt>
              <dd>{formatearFechaLarga(gasto.fechaPago)}</dd>
            </div>
            <div>
              <dt>Medio</dt>
              <dd>{gasto.metodoPago?.nombre}{gasto.referencia ? ` · ${gasto.referencia}` : ''}</dd>
            </div>
            <div>
              <dt>Pagó</dt>
              <dd>{gasto.pagador?.nombre ?? '—'}</dd>
            </div>
            <div>
              <dt>Caja</dt>
              <dd>
                {gasto.desdeCaja
                  ? (puede.verCaja && gasto.turnoId ? <Link to={`/caja/turnos/${gasto.turnoId}`}>Salió de la caja (turno #{gasto.turnoId})</Link> : 'Salió de la caja')
                  : 'No salió de la caja'}
              </dd>
            </div>
          </dl>
        </Card>
      )}

      {gasto.estado === 'anulado' && (
        <p className="gasto-detalle__anulado" role="status">
          <Badge variante="danger">Anulado</Badge>
          <span className="gasto-detalle__motivo">
            {gasto.motivoAnulacion}
            <small>{gasto.anulador?.nombre ? `${gasto.anulador.nombre} · ` : ''}{formatearFechaHora(gasto.anuladoEn)}{gasto.desdeCaja ? ' · el efectivo volvió a la caja' : ''}</small>
          </span>
        </p>
      )}

      {esModelo && gasto.estado !== 'anulado' && (
        <Card
          titulo="Se repite cada mes"
          descripcion={gasto.recurrente ? 'Cada mes se crea este gasto pendiente, con el mismo día de vencimiento' : 'Actívalo para el arriendo, los servicios, la nómina…'}
          acciones={puede.editar && (
            <Switch
              etiqueta={gasto.recurrente ? 'Activo' : 'Apagado'}
              checked={gasto.recurrente}
              disabled={cambiandoRepeticion}
              onChange={(e) => alternarRepeticion(e.target.checked)}
            />
          )}
          sinPadding={gasto.generados?.length > 0}
        >
          {gasto.generados?.length > 0 ? (
            <Table columnas={columnasGenerados} datos={gasto.generados} onFilaClick={(g) => navegar(`/gastos/${g.id}`)} />
          ) : (
            <p className="gasto-detalle__sin-meses">{gasto.recurrente ? 'El primer mes nuevo se crea solo al empezar el mes siguiente.' : 'Este gasto no se repite.'}</p>
          )}
        </Card>
      )}

      <GastoModal
        key={`editar-${edicion.apertura}`}
        abierto={edicion.abierto}
        gasto={gasto}
        onClose={() => setEdicion((e) => ({ ...e, abierto: false }))}
        onGuardado={(actualizado, mensaje) => {
          setEdicion((e) => ({ ...e, abierto: false }));
          setCarga((c) => ({ ...c, gasto: actualizado }));
          toast.exito(actualizado.descripcion, { titulo: mensaje });
        }}
      />
      <PagoGastoModal key={`pago-${pago.modal.apertura}`} {...pago.modal} />
      <CheckExito {...pago.check} />
      <AnularModal
        key={`anular-${anulando.apertura}`}
        abierto={anulando.abierto}
        titulo={`¿Anular el gasto de ${formatoMoneda(gasto.monto)}?`}
        advertencia={`El gasto queda anulado y no cuenta en los totales.${gasto.desdeCaja ? ' El efectivo vuelve a la caja abierta.' : ''} No se puede deshacer.`}
        textoConfirmar="Sí, anular gasto"
        onClose={() => setAnulando((a) => ({ ...a, abierto: false }))}
        onAnular={confirmarAnulacion}
      />
      <ConfirmDialog
        abierto={eliminando.abierto}
        titulo="¿Eliminar este gasto?"
        mensaje={gasto.recurrente ? 'Se elimina y deja de repetirse cada mes. Los meses que ya se crearon se quedan.' : 'Se quita de la lista de gastos por pagar.'}
        textoConfirmar="Sí, eliminar"
        cargando={eliminando.cargando}
        onConfirm={confirmarEliminacion}
        onCancel={() => setEliminando({ abierto: false, cargando: false })}
      />
    </div>
  );
}

export default GastoDetallePage;
