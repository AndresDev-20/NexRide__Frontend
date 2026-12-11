import { Link } from 'react-router-dom';
import Card from '../../../../components/Card/Card';
import Badge from '../../../../components/Badge/Badge';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import { usePermiso } from '../../../../hooks/usePermiso';
import { PERMISOS } from '../../../../utils/permisos';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFecha, formatearHora, hoyBogota } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import './UltimasVentas.css';

// Hoy solo la hora; otro día, la fecha y la hora
const cuando = (fecha) => {
  const dia = new Date(fecha).toLocaleDateString('sv-SE', { timeZone: 'America/Bogota' });
  return dia === hoyBogota() ? formatearHora(fecha) : `${formatearFecha(fecha)} ${formatearHora(fecha)}`;
};

/**
 * Las últimas ventas (8): número, cuándo, cliente, contado o crédito y total (tachado si se
 * anuló). Cada una lleva a su detalle. Sin ventas.ver_todas, el backend manda solo las propias.
 * Se actualiza con el resto del dashboard (cada minuto).
 */
function UltimasVentas({ datos, cargando }) {
  const puedeVer = usePermiso([PERMISOS.VENTAS_VER, PERMISOS.VENTAS_VER_TODAS]);
  const ventas = datos?.ultimasVentas ?? [];

  return (
    <Card
      titulo="Últimas ventas"
      acciones={puedeVer && ventas.length > 0 && <Link to="/ventas" className="ultimas-ventas__todas">Ver todas</Link>}
      className="ultimas-ventas"
    >
      {cargando && <Skeleton lineas={5} />}
      {!cargando && ventas.length === 0 && <EmptyState compacto icono="receipt" titulo="Todavía no hay ventas" />}
      {!cargando && ventas.length > 0 && (
        <ul className="ultimas-ventas__lista">
          {ventas.map((v, i) => {
            const anulada = v.estado === 'anulada';
            const contenido = (
              <>
                <span className="ultimas-ventas__info">
                  <strong>{v.numero}</strong>
                  <small>{cuando(v.fecha)} · {v.cliente}{datos.alcance === 'negocio' && v.vendedor ? ` · ${v.vendedor}` : ''}</small>
                </span>
                {anulada
                  ? <Badge variante="neutral">Anulada</Badge>
                  : v.tipo === 'credito' && <Badge variante="accent">Crédito</Badge>}
                <strong className={cx('ultimas-ventas__total', 'tabular', anulada && 'ultimas-ventas__total--anulada')}>{formatoMoneda(v.total)}</strong>
              </>
            );
            return (
              <li key={v.id} className="cascade-item" style={{ '--stagger-index': i }}>
                {puedeVer
                  ? <Link to={`/ventas/${v.id}`} className="ultimas-ventas__fila">{contenido}</Link>
                  : <span className="ultimas-ventas__fila">{contenido}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

export default UltimasVentas;
