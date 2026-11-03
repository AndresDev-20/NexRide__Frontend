import { Link } from 'react-router-dom';
import Card from '../../../../components/Card/Card';
import Badge from '../../../../components/Badge/Badge';
import Icon from '../../../../components/Icon/Icon';
import { useContador } from '../../../../hooks/useContador';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearHora } from '../../../../utils/fechas';
import './CajaHoy.css';

/**
 * Tarjeta del inicio con el estado de la caja: abierta (desde qué hora y cuánto efectivo debe
 * haber, con contador animado) o cerrada, y si hay turnos esperando confirmación.
 * `caja` viene del dashboard: { abierta, abiertaDesde, esperado, ventasEfectivo, turnosPorConfirmar }.
 */
function CajaHoy({ caja }) {
  const esperado = useContador(caja?.esperado ?? 0);
  if (!caja) return null;

  return (
    <Card
      titulo="Caja"
      acciones={caja.abierta ? <Badge variante="success" punto pulso>Abierta</Badge> : <Badge variante="neutral" punto>Cerrada</Badge>}
      className="caja-hoy"
    >
      {caja.abierta ? (
        <>
          <p className="caja-hoy__monto tabular">{formatoMoneda(Math.round(esperado))}</p>
          <p className="caja-hoy__texto">Efectivo que debe haber · abierta desde las {formatearHora(caja.abiertaDesde)}</p>
        </>
      ) : (
        <p className="caja-hoy__texto"><Icon nombre="lock" tamano={16} /> No hay turno abierto: no se puede recibir efectivo.</p>
      )}
      {caja.turnosPorConfirmar > 0 && (
        <p className="caja-hoy__aviso"><Icon nombre="clock" tamano={16} /> {caja.turnosPorConfirmar} turno(s) por confirmar</p>
      )}
      <Link to="/caja" className="caja-hoy__ver">Ir a la caja <Icon nombre="chevron-right" tamano={16} /></Link>
    </Card>
  );
}

export default CajaHoy;
