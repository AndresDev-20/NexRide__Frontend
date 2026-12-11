import { useMemo } from 'react';
import Icon from '../../../../components/Icon/Icon';
import { hoyBogota } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import { PERIODOS, ultimosMeses } from '../../utils/periodo';
import './SelectorPeriodo.css';

/**
 * Selector del periodo del dashboard: Hoy, Ayer, 7 días, 30 días, 12 meses, un día o un mes.
 * `valor` es { periodo } o { dia } o { mes }; `onCambiar` recibe el nuevo objeto.
 * La opción escogida lleva una "píldora" que se desliza entre botones (solo transform).
 */
function SelectorPeriodo({ valor, onCambiar }) {
  const hoy = hoyBogota();
  const meses = useMemo(() => ultimosMeses(hoy), [hoy]);
  const indice = PERIODOS.findIndex((p) => p.valor === valor.periodo);

  return (
    <div className="selector-periodo">
      <div className="selector-periodo__fijos" role="radiogroup" aria-label="Periodo" style={{ '--indice': Math.max(indice, 0), '--cantidad': PERIODOS.length }}>
        {indice >= 0 && <span className="selector-periodo__pildora" aria-hidden="true" />}
        {PERIODOS.map((p) => (
          <button
            key={p.valor}
            type="button"
            role="radio"
            aria-checked={valor.periodo === p.valor}
            className={cx('selector-periodo__opcion', valor.periodo === p.valor && 'selector-periodo__opcion--activa')}
            onClick={() => onCambiar({ periodo: p.valor })}
          >
            {p.etiqueta}
          </button>
        ))}
      </div>

      <label className={cx('selector-periodo__campo', valor.dia && 'selector-periodo__campo--activo')}>
        <span className="selector-periodo__etiqueta">Día</span>
        <input
          type="date"
          className="selector-periodo__control"
          max={hoy}
          value={valor.dia ?? ''}
          onChange={(e) => (e.target.value ? onCambiar({ dia: e.target.value }) : onCambiar({ periodo: 'hoy' }))}
          aria-label="Escoger un día"
        />
      </label>

      <label className={cx('selector-periodo__campo', valor.mes && 'selector-periodo__campo--activo')}>
        <span className="selector-periodo__etiqueta">Mes</span>
        <select
          className="selector-periodo__control"
          value={valor.mes ?? ''}
          onChange={(e) => (e.target.value ? onCambiar({ mes: e.target.value }) : onCambiar({ periodo: 'hoy' }))}
          aria-label="Escoger un mes"
        >
          <option value="">Elegir mes</option>
          {meses.map((m) => <option key={m.valor} value={m.valor}>{m.etiqueta}</option>)}
        </select>
        <Icon nombre="chevron-down" tamano={14} className="selector-periodo__flecha" />
      </label>
    </div>
  );
}

export default SelectorPeriodo;
