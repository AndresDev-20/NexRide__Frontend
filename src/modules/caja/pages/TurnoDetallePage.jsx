import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Badge from '../../../components/Badge/Badge';
import StatCard from '../../../components/StatCard/StatCard';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import TablaMovimientosCaja from '../components/TablaMovimientosCaja/TablaMovimientosCaja';
import DiferenciaCaja from '../components/DiferenciaCaja/DiferenciaCaja';
import { obtenerTurno } from '../services/caja.service';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import { formatearFechaHora } from '../../../utils/fechas';
import './TurnoDetallePage.css';

const ESTADOS = {
  abierto: { variante: 'primary', texto: 'Abierto' },
  cerrado: { variante: 'warning', texto: 'Por confirmar' },
  confirmado: { variante: 'success', texto: 'Confirmado' }
};

/**
 * Detalle de un turno: quién abrió, cerró y confirmó (o si fue el sistema), el arqueo
 * (esperado, contado, diferencia), el conteo por billetes y monedas y todos sus movimientos.
 */
function TurnoDetallePage() {
  const { id } = useParams();
  const [carga, setCarga] = useState({ cargando: true, turno: null, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    obtenerTurno(id)
      .then((turno) => vigente && setCarga({ cargando: false, turno, error: null }))
      .catch((error) => vigente && setCarga({ cargando: false, turno: null, error }));
    return () => {
      vigente = false;
    };
  }, [id, version]);

  const { cargando, turno, error } = carga;

  if (error) {
    return (
      <div className="turno-detalle">
        <PageHeader titulo="Turno de caja" volverA="/caja/historial?vista=turnos" />
        <EmptyState variante="error" titulo={error.status === 404 ? 'Este turno no existe' : undefined} descripcion={error.message} onReintentar={error.status === 404 ? undefined : () => setVersion((v) => v + 1)} />
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="turno-detalle">
        <Skeleton ancho="40%" alto="2rem" />
        <Skeleton forma="rectangulo" alto="8rem" />
        <Skeleton forma="rectangulo" alto="14rem" />
      </div>
    );
  }

  const estado = ESTADOS[turno.estado];
  const conteo = Object.entries(turno.conteo ?? {}).sort(([a], [b]) => Number(b) - Number(a));

  return (
    <div className="turno-detalle">
      <PageHeader
        titulo={`Turno del ${formatearFechaHora(turno.abiertoEn)}`}
        descripcion={turno.caja?.nombre}
        volverA="/caja/historial?vista=turnos"
        acciones={<Badge variante={estado.variante} punto>{estado.texto}</Badge>}
      />

      <dl className="turno-detalle__quien">
        <div>
          <dt>Abrió</dt>
          <dd>{turno.aperturaAutomatica ? 'Sistema (automática)' : turno.abridor?.nombre ?? '—'}<small>{formatearFechaHora(turno.abiertoEn)}</small></dd>
        </div>
        <div>
          <dt>Cerró</dt>
          <dd>{turno.cerradoEn ? (turno.cierreAutomatico ? 'Sistema (automático)' : turno.cerrador?.nombre ?? '—') : '—'}<small>{turno.cerradoEn ? formatearFechaHora(turno.cerradoEn) : 'Sigue abierto'}</small></dd>
        </div>
        <div>
          <dt>Confirmó</dt>
          <dd>{turno.confirmador?.nombre ?? '—'}<small>{turno.confirmadoEn ? formatearFechaHora(turno.confirmadoEn) : 'Pendiente'}</small></dd>
        </div>
      </dl>

      <section className="turno-detalle__tarjetas" aria-label="Arqueo">
        <StatCard titulo="Base" valor={turno.montoInicial} formato="moneda" icono="wallet" />
        <StatCard titulo="Ventas en efectivo" valor={turno.ventasEfectivo} formato="moneda" icono="cart" color="success" />
        <StatCard titulo="Otros ingresos" valor={turno.ingresos} formato="moneda" icono="arrow-down" color="accent" />
        <StatCard titulo="Retiros" valor={turno.egresos} formato="moneda" icono="arrow-up" color="warning" />
      </section>

      <Card titulo="Arqueo">
        <div className="turno-detalle__arqueo">
          <div>
            <span>Debía haber</span>
            <strong className="tabular">{formatoMoneda(turno.montoEsperado)}</strong>
          </div>
          <div>
            <span>Se contó</span>
            <strong className="tabular">{turno.estado === 'abierto' ? '—' : turno.pendienteConteo ? 'Falta el conteo' : formatoMoneda(turno.montoContado)}</strong>
          </div>
          <div>
            <span>Diferencia</span>
            {turno.estado === 'abierto' || turno.pendienteConteo ? <strong>—</strong> : <DiferenciaCaja valor={turno.diferencia} grande />}
          </div>
        </div>
        {conteo.length > 0 && (
          <ul className="turno-detalle__conteo" aria-label="Conteo por billetes y monedas">
            {conteo.map(([valor, cantidad]) => (
              <li key={valor}>
                <span className="tabular">{formatoNumero(cantidad)} × {formatoMoneda(Number(valor))}</span>
                <strong className="tabular">{formatoMoneda(Number(valor) * cantidad)}</strong>
              </li>
            ))}
          </ul>
        )}
        {turno.observaciones && <p className="turno-detalle__observaciones">{turno.observaciones}</p>}
      </Card>

      <Card titulo="Movimientos" sinPadding>
        <TablaMovimientosCaja movimientos={turno.movimientos ?? []} />
      </Card>
    </div>
  );
}

export default TurnoDetallePage;
