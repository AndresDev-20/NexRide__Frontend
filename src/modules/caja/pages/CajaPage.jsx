import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Icon from '../../../components/Icon/Icon';
import StatCard from '../../../components/StatCard/StatCard';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import CajaCerrada from '../components/CajaCerrada/CajaCerrada';
import MovimientoCajaModal from '../components/MovimientoCajaModal/MovimientoCajaModal';
import ArqueoModal from '../components/ArqueoModal/ArqueoModal';
import TablaMovimientosCaja from '../components/TablaMovimientosCaja/TablaMovimientosCaja';
import DiferenciaCaja from '../components/DiferenciaCaja/DiferenciaCaja';
import AnularModal from '../../compras/components/AnularModal/AnularModal';
import { obtenerEstadoCaja, obtenerTurno, cerrarTurno, confirmarTurno, anularMovimientoCaja } from '../services/caja.service';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda } from '../../../utils/formatoMoneda';
import { formatearFechaHora, formatearHora } from '../../../utils/fechas';
import './CajaPage.css';

/**
 * Caja del turno actual:
 * - Cerrada: base sugerida y botón para abrir (con animación del cajón).
 * - Abierta: base, ventas en efectivo, ingresos, retiros y efectivo esperado; ingresos y retiros
 *   manuales; movimientos del turno; cerrar con arqueo (conteo por billetes y monedas).
 * - El último turno cerrado aparece para que el administrador lo confirme (si fue automático,
 *   primero registra el conteo real).
 * Se actualiza sola al volver a la pestaña, porque las ventas cambian el efectivo.
 */
function CajaPage() {
  const toast = useToast();
  const navegar = useNavigate();
  const { tienePermiso } = useAuth();
  const puede = {
    abrir: tienePermiso(PERMISOS.CAJA_ABRIR),
    cerrar: tienePermiso(PERMISOS.CAJA_CERRAR),
    confirmar: tienePermiso(PERMISOS.CAJA_CONFIRMAR),
    movimientos: tienePermiso(PERMISOS.CAJA_MOVIMIENTOS),
    historial: tienePermiso(PERMISOS.CAJA_HISTORIAL),
    gestionar: tienePermiso(PERMISOS.CAJA_GESTIONAR)
  };

  const [carga, setCarga] = useState({ cargando: true, estado: null, movimientos: [], error: null });
  const [version, setVersion] = useState(0);
  const [movimiento, setMovimiento] = useState({ abierto: false, tipo: 'ingreso', apertura: 0 });
  const [arqueo, setArqueo] = useState({ abierto: false, modo: 'cerrar', apertura: 0 });
  const [confirmando, setConfirmando] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [aAnular, setAAnular] = useState({ movimiento: null, apertura: 0 });

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let vigente = true;
    obtenerEstadoCaja()
      .then(async (estado) => {
        // Los movimientos del turno abierto vienen en su detalle
        const detalle = estado.turno ? await obtenerTurno(estado.turno.id) : null;
        if (vigente) setCarga({ cargando: false, estado, movimientos: detalle?.movimientos ?? [], error: null });
      })
      .catch((error) => vigente && setCarga({ cargando: false, estado: null, movimientos: [], error }));
    return () => {
      vigente = false;
    };
  }, [version]);

  // Al volver a la pestaña se recarga: mientras tanto pudo haber ventas en efectivo
  useEffect(() => {
    window.addEventListener('focus', recargar);
    return () => window.removeEventListener('focus', recargar);
  }, [recargar]);

  const { cargando, estado, movimientos, error } = carga;

  const cerrar = async (datos, observaciones) => {
    const turno = await cerrarTurno(estado.turno.id, { ...datos, observaciones });
    setArqueo((a) => ({ ...a, abierto: false }));
    const { diferencia } = turno;
    const texto = diferencia === 0 ? 'La caja cuadró exacto' : diferencia > 0 ? `Sobran ${formatoMoneda(diferencia)}` : `Faltan ${formatoMoneda(-diferencia)}`;
    toast.exito(texto, { titulo: 'Turno cerrado' });
    recargar();
  };

  const registrarConteo = async (datos, observaciones) => {
    await confirmarTurno(estado.ultimoTurno.id, { ...datos, observaciones });
    setArqueo((a) => ({ ...a, abierto: false }));
    toast.exito('Se registró el conteo real y el cierre quedó confirmado', { titulo: 'Turno confirmado' });
    recargar();
  };

  const confirmar = async () => {
    setProcesando(true);
    try {
      await confirmarTurno(estado.ultimoTurno.id);
      toast.exito('El cierre de caja quedó confirmado');
      setConfirmando(false);
      recargar();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(false);
    }
  };

  const anular = async (motivo) => {
    try {
      await anularMovimientoCaja(aAnular.movimiento.id, motivo);
      toast.exito('Movimiento anulado');
      setAAnular((a) => ({ ...a, movimiento: null }));
      recargar();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (error) {
    return (
      <div className="caja-page">
        <PageHeader titulo="Caja" />
        <EmptyState variante="error" descripcion={error.message} onReintentar={recargar} />
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="caja-page">
        <Skeleton ancho="30%" alto="2rem" />
        <div className="caja-page__tarjetas">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} forma="rectangulo" alto="6rem" />)}</div>
        <Skeleton forma="rectangulo" alto="14rem" />
      </div>
    );
  }

  const { caja, parametros, turno, ultimoTurno, turnosPorConfirmar, denominaciones } = estado;
  const ultimoPorConfirmar = ultimoTurno?.estado === 'cerrado' ? ultimoTurno : null;

  return (
    <div className="caja-page">
      <PageHeader
        titulo="Caja"
        descripcion={turno
          ? `${caja.nombre} · abierta desde las ${formatearHora(turno.abiertoEn)} ${turno.aperturaAutomatica ? '(apertura automática)' : `por ${turno.abridor?.nombre ?? '—'}`}`
          : caja.nombre}
        acciones={(
          <>
            <Button variante="ghost" icono="refresh" soloIcono title="Actualizar" aria-label="Actualizar" onClick={recargar} />
            {puede.historial && <Button variante="secondary" icono="history" onClick={() => navegar('/caja/historial')}>Historial y cuadre</Button>}
          </>
        )}
      />

      {/* Turnos cerrados que esperan la confirmación del administrador */}
      {ultimoPorConfirmar && (
        <div className="caja-page__por-confirmar" role="status">
          <Icon nombre={ultimoPorConfirmar.pendienteConteo ? 'alert-triangle' : 'clock'} tamano={22} />
          <div className="caja-page__por-confirmar-texto">
            <strong>
              {ultimoPorConfirmar.pendienteConteo ? 'El último turno se cerró solo: falta el conteo' : 'El último turno está cerrado y falta confirmarlo'}
            </strong>
            <span>
              Cerrado {formatearFechaHora(ultimoPorConfirmar.cerradoEn)} {ultimoPorConfirmar.cierreAutomatico ? 'por el sistema' : `por ${ultimoPorConfirmar.cerrador?.nombre ?? '—'}`}
              {' · '}Esperado {formatoMoneda(ultimoPorConfirmar.montoEsperado)}
              {!ultimoPorConfirmar.pendienteConteo && <> · <DiferenciaCaja valor={ultimoPorConfirmar.diferencia} /></>}
            </span>
            {turnosPorConfirmar > 1 && puede.historial && (
              <Link to="/caja/historial?estado=cerrado">Hay {turnosPorConfirmar} turnos por confirmar</Link>
            )}
          </div>
          {puede.confirmar && (
            <div className="caja-page__por-confirmar-acciones">
              {ultimoPorConfirmar.pendienteConteo ? (
                <Button icono="wallet" onClick={() => setArqueo((a) => ({ abierto: true, modo: 'conteo', apertura: a.apertura + 1 }))}>Registrar conteo</Button>
              ) : (
                <>
                  <Button variante="secondary" onClick={() => setArqueo((a) => ({ abierto: true, modo: 'conteo', apertura: a.apertura + 1 }))}>Corregir conteo</Button>
                  <Button icono="check" onClick={() => setConfirmando(true)}>Confirmar</Button>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {!turno ? (
        <CajaCerrada
          key={caja.id}
          caja={caja}
          parametros={parametros}
          puedeAbrir={puede.abrir}
          puedeCambiarMonto={puede.gestionar}
          onAbierta={recargar}
        />
      ) : (
        <>
          <section className="caja-page__tarjetas" aria-label="Efectivo del turno">
            <StatCard titulo="Base" valor={turno.montoInicial} formato="moneda" icono="wallet" />
            <StatCard titulo="Ventas en efectivo" valor={turno.ventasEfectivo} formato="moneda" icono="cart" color="success" />
            <StatCard titulo="Otros ingresos" valor={turno.ingresos} formato="moneda" icono="arrow-down" color="accent" />
            <StatCard titulo="Retiros" valor={turno.egresos} formato="moneda" icono="arrow-up" color="warning" />
            <StatCard titulo="Debe haber en caja" valor={turno.montoEsperado} formato="moneda" icono="check-circle" className="caja-page__esperado" />
          </section>

          <div className="caja-page__acciones">
            {puede.movimientos && (
              <>
                <Button variante="success" icono="plus" onClick={() => setMovimiento((m) => ({ abierto: true, tipo: 'ingreso', apertura: m.apertura + 1 }))}>Ingreso</Button>
                <Button variante="secondary" icono="minus" onClick={() => setMovimiento((m) => ({ abierto: true, tipo: 'egreso', apertura: m.apertura + 1 }))}>Retiro</Button>
              </>
            )}
            {puede.cerrar && (
              <Button variante="danger" icono="lock" className="caja-page__cerrar" onClick={() => setArqueo((a) => ({ abierto: true, modo: 'cerrar', apertura: a.apertura + 1 }))}>
                Cerrar turno
              </Button>
            )}
          </div>

          <Card titulo="Movimientos del turno" acciones={<Badge>{movimientos.filter((m) => m.estado === 'activo').length}</Badge>} sinPadding>
            <TablaMovimientosCaja
              movimientos={movimientos}
              onAnular={puede.movimientos ? (m) => setAAnular((a) => ({ movimiento: m, apertura: a.apertura + 1 })) : undefined}
            />
          </Card>
        </>
      )}

      {turno && (
        <MovimientoCajaModal
          key={`mov-${movimiento.apertura}`}
          abierto={movimiento.abierto}
          tipo={movimiento.tipo}
          turnoId={turno.id}
          disponible={turno.montoEsperado}
          onClose={() => setMovimiento((m) => ({ ...m, abierto: false }))}
          onGuardado={() => {
            setMovimiento((m) => ({ ...m, abierto: false }));
            recargar();
          }}
        />
      )}

      {(turno || ultimoPorConfirmar) && (
        <ArqueoModal
          key={`arqueo-${arqueo.apertura}`}
          abierto={arqueo.abierto}
          titulo={arqueo.modo === 'cerrar' ? 'Cerrar turno' : 'Conteo real del turno'}
          descripcion={arqueo.modo === 'cerrar'
            ? 'Cuenta el dinero que hay en la caja'
            : `Turno del ${formatearFechaHora(ultimoPorConfirmar?.abiertoEn)}. Al guardar, el cierre queda confirmado`}
          esperado={arqueo.modo === 'cerrar' ? turno?.montoEsperado ?? 0 : ultimoPorConfirmar?.montoEsperado ?? 0}
          denominaciones={denominaciones}
          textoGuardar={arqueo.modo === 'cerrar' ? 'Cerrar turno' : 'Confirmar cierre'}
          onClose={() => setArqueo((a) => ({ ...a, abierto: false }))}
          onGuardar={arqueo.modo === 'cerrar' ? cerrar : registrarConteo}
        />
      )}

      <ConfirmDialog
        abierto={confirmando}
        titulo="¿Confirmar el cierre de caja?"
        mensaje={ultimoPorConfirmar && `Esperado ${formatoMoneda(ultimoPorConfirmar.montoEsperado)}, contado ${formatoMoneda(ultimoPorConfirmar.montoContado)}. Después no se puede cambiar.`}
        textoConfirmar="Sí, confirmar"
        variante="primary"
        cargando={procesando}
        onConfirm={confirmar}
        onCancel={() => setConfirmando(false)}
      />

      <AnularModal
        key={`anular-${aAnular.apertura}`}
        abierto={Boolean(aAnular.movimiento)}
        titulo={`¿Anular "${aAnular.movimiento?.concepto}"?`}
        advertencia={`El movimiento de ${formatoMoneda(aAnular.movimiento?.monto)} deja de contar en el efectivo esperado. Queda en el historial como anulado.`}
        textoConfirmar="Sí, anular"
        onClose={() => setAAnular((a) => ({ ...a, movimiento: null }))}
        onAnular={anular}
      />
    </div>
  );
}

export default CajaPage;
