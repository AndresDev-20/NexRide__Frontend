import Icon from '../Icon/Icon';
import Skeleton from '../Skeleton/Skeleton';
import { useContador } from '../../hooks/useContador';
import { formatoMoneda, formatoNumero, formatoPorcentaje } from '../../utils/formatoMoneda';
import { cx } from '../../utils/clases';
import './StatCard.css';

const FORMATOS = {
  moneda: formatoMoneda,
  numero: formatoNumero,
  porcentaje: formatoPorcentaje
};

/**
 * Indicador con número animado (dashboard).
 *   <StatCard titulo="Ventas de hoy" valor={1250000} formato="moneda" icono="cart"
 *             tendencia={{ valor: 12, texto: 'vs. ayer' }} />
 * Colores: primary, accent, success, warning, danger.
 */
function StatCard({ titulo, valor = 0, formato = 'numero', icono, color = 'primary', tendencia, cargando = false, className }) {
  const animado = useContador(cargando ? 0 : valor);
  const formatear = FORMATOS[formato] || formatoNumero;
  const sube = tendencia && tendencia.valor >= 0;

  return (
    <article className={cx('stat-card', `stat-card--${color}`, className)}>
      <div className="stat-card__top">
        <p className="stat-card__title">{titulo}</p>
        {icono && (
          <span className="stat-card__icon">
            <Icon nombre={icono} tamano={20} />
          </span>
        )}
      </div>

      {cargando ? (
        <Skeleton ancho="60%" alto="2rem" />
      ) : (
        <p className="stat-card__value tabular">{formatear(animado)}</p>
      )}

      {tendencia && !cargando && (
        <p className={cx('stat-card__trend', sube ? 'stat-card__trend--up' : 'stat-card__trend--down')}>
          <Icon nombre={sube ? 'trending-up' : 'trending-down'} tamano={16} />
          <span>{formatoPorcentaje(Math.abs(tendencia.valor))}</span>
          {tendencia.texto && <span className="stat-card__trend-text">{tendencia.texto}</span>}
        </p>
      )}
    </article>
  );
}

export default StatCard;
