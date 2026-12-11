import { useEffect, useState } from 'react';
import Button from '../../../../components/Button/Button';
import Icon from '../../../../components/Icon/Icon';
import { listarGastos } from '../../services/gastos.service';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import { nombreDelMes } from '../../utils/calendario';
import './AlertaVencimientos.css';

// Cuántos días antes se avisa
const DIAS_AVISO = 3;
const MAXIMO = 5;

const cuando = (g) => {
  const d = g.diasParaVencer;
  if (d < 0) return `Venció hace ${formatoNumero(-d)} día${d === -1 ? '' : 's'}`;
  if (d === 0) return 'Vence hoy';
  if (d === 1) return 'Vence mañana';
  return `Vence en ${formatoNumero(d)} días`;
};

/**
 * Aviso arriba de la página de gastos: los vencidos y los que vencen en los próximos 3 días,
 * con el botón para pagarlos. Si no hay nada, no se muestra.
 * Se vuelve a consultar cuando cambia `version` (por ejemplo, después de un pago).
 */
function AlertaVencimientos({ version, onPagar, onVerTodos }) {
  const [gastos, setGastos] = useState([]);

  useEffect(() => {
    let vigente = true;
    Promise.all([
      listarGastos({ estado: 'vencido', limit: MAXIMO }),
      listarGastos({ proximos: DIAS_AVISO, limit: MAXIMO })
    ])
      .then(([vencidos, proximos]) => vigente && setGastos([...vencidos.datos, ...proximos.datos].slice(0, MAXIMO)))
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [version]);

  if (!gastos.length) return null;
  const hayVencidos = gastos.some((g) => g.semaforo === 'vencida');

  return (
    <section className={cx('alerta-vencimientos', hayVencidos && 'alerta-vencimientos--vencidos')} role="alert" aria-label="Gastos por pagar pronto">
      <header className="alerta-vencimientos__titulo">
        <Icon nombre={hayVencidos ? 'alert-triangle' : 'clock'} tamano={18} />
        <strong>{hayVencidos ? 'Hay gastos vencidos' : `Vencen en los próximos ${DIAS_AVISO} días`}</strong>
        {onVerTodos && <Button variante="ghost" tamano="sm" onClick={onVerTodos}>Ver todos</Button>}
      </header>
      <ul className="alerta-vencimientos__lista">
        {gastos.map((g, i) => (
          <li key={g.id} className="alerta-vencimientos__item cascade-item" style={{ '--stagger-index': i }}>
            <span className="alerta-vencimientos__texto">
              <strong>{g.descripcion}</strong>
              <small className={cx(g.semaforo === 'vencida' && 'alerta-vencimientos__vencido')}>
                {cuando(g)} · {g.categoria?.nombre}{g.periodo ? ` · ${nombreDelMes(g.periodo)}` : ''}
              </small>
            </span>
            <strong className="alerta-vencimientos__monto tabular">{formatoMoneda(g.monto)}</strong>
            {onPagar && <Button tamano="sm" icono="wallet" onClick={() => onPagar(g)}>Pagar</Button>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default AlertaVencimientos;
