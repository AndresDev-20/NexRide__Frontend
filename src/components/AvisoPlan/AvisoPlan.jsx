import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import { formatoNumero } from '../../utils/formatoMoneda';
import './AvisoPlan.css';

const NOMBRES = {
  usuarios: ['usuario', 'usuarios'],
  cajas: ['caja', 'cajas'],
  productos: ['producto', 'productos']
};

/**
 * Aviso del límite del plan en una pantalla del almacén:
 *   <AvisoPlan tipo="usuarios" limite={useLimitePlan('usuarios')} />
 * Sin límite no muestra nada. Se pone amarillo al 75 % y rojo al llegar al tope.
 */
function AvisoPlan({ tipo, limite, className }) {
  if (!limite || limite.maximo === null) return null;
  const [uno, varios] = NOMBRES[tipo];
  const nombre = limite.maximo === 1 ? uno : varios;
  const nivel = limite.lleno ? 'lleno' : limite.cerca ? 'cerca' : 'normal';

  return (
    <p className={cx('aviso-plan', `aviso-plan--${nivel}`, className)} role="status">
      <Icon nombre={limite.lleno ? 'alert-triangle' : 'layers'} tamano={16} />
      <span>
        Usas <strong className="tabular">{formatoNumero(limite.usados)} de {formatoNumero(limite.maximo)}</strong> {nombre} de tu plan {limite.plan}.
        {limite.lleno && ' Llegaste al tope: para tener más, comunícate con NEXOON.'}
      </span>
    </p>
  );
}

export default AvisoPlan;
