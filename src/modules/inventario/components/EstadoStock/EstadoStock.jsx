import Badge from '../../../../components/Badge/Badge';
import { formatoNumero } from '../../../../utils/formatoMoneda';
import './EstadoStock.css';

/**
 * Stock de un producto con su insignia: disponible (verde), bajo (amarillo que late) o agotado (rojo).
 *   <EstadoStock producto={producto} />
 * `soloInsignia` muestra solo la insignia, sin la cantidad.
 */
function EstadoStock({ producto, soloInsignia = false }) {
  const { stock, estadoStock, activo } = producto;
  const insignia = !activo
    ? <Badge variante="neutral">Inactivo</Badge>
    : {
      agotado: <Badge variante="danger" punto>Agotado</Badge>,
      bajo: <Badge variante="warning" pulso>Stock bajo</Badge>,
      disponible: <Badge variante="success" punto>Disponible</Badge>
    }[estadoStock];

  if (soloInsignia) return insignia;

  return (
    <span className="estado-stock">
      <strong className="estado-stock__cantidad tabular">{formatoNumero(stock)}</strong>
      {insignia}
    </span>
  );
}

export default EstadoStock;
