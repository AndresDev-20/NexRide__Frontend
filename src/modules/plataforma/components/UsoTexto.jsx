import { formatoNumero } from '../../../utils/formatoMoneda';
import { formatoBytes } from '../../../utils/formatoBytes';
import { cx } from '../../../utils/clases';

// "2/3 usu." o "140 prod." (sin límite). En rojo si ya llegó al tope
const parte = (usado, maximo, sufijo) => {
  const lleno = maximo != null && usado >= maximo;
  return (
    <span key={sufijo} className={cx('uso-texto__parte', lleno && 'uso-texto__parte--lleno')}>
      {formatoNumero(usado)}{maximo != null && `/${formatoNumero(maximo)}`} {sufijo}
    </span>
  );
};

/**
 * Uso de un almacén en una línea, como en la lista de almacenes:
 *   "2/3 usu. · 1/1 cajas · 140/1.000 prod. · 3,9 MB"
 */
function UsoTexto({ uso, limites = {}, espacio }) {
  if (!uso) return '—';
  return (
    <span className="uso-texto">
      {parte(uso.usuarios, limites.usuarios, 'usu.')}
      {parte(uso.cajas, limites.cajas, 'cajas')}
      {parte(uso.productos, limites.productos, 'prod.')}
      {espacio != null && <span className="uso-texto__parte">{formatoBytes(espacio)}</span>}
    </span>
  );
}

export default UsoTexto;
