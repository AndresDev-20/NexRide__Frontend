import { useState } from 'react';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import { hoyBogota } from '../../../../utils/fechas';
import { PERIODOS, periodoDe, rangoDe } from '../../utils/periodos';
import './FiltrosInforme.css';

const CON_LIMITE = ['productos', 'cartera'];

/**
 * Filtros de un informe: atajos de periodo (o un rango a mano), la agrupación y, en productos y
 * cartera, cuántos trae cada lista. Comparativos solo pide la fecha de referencia.
 * `filtros` = { desde, hasta, agrupar, limite } (vacío = lo que decida el backend).
 * `onCambiar(cambios)` actualiza los filtros (la página los guarda en la URL).
 */
function FiltrosInforme({ tipo, filtros, onCambiar }) {
  const hoy = hoyBogota();
  const periodoActual = periodoDe(filtros, hoy);
  // "Otro rango" se queda abierto aunque las fechas coincidan con un atajo
  const [aMano, setAMano] = useState(periodoActual === 'personalizado');
  const periodo = aMano ? 'personalizado' : periodoActual;

  if (tipo === 'comparativos') {
    return (
      <div className="filtros-informe">
        <Input
          etiqueta="Comparar hasta el"
          type="date"
          max={hoy}
          value={filtros.hasta || hoy}
          onChange={(e) => onCambiar({ hasta: e.target.value, desde: '' })}
          ayuda="Este mes y este año, contra el mismo tramo del periodo anterior"
        />
      </div>
    );
  }

  const escogerPeriodo = (valor) => {
    if (valor === 'personalizado') {
      setAMano(true);
      onCambiar(rangoDe(periodoActual === 'personalizado' ? 'mes' : periodoActual, hoy));
      return;
    }
    setAMano(false);
    onCambiar({ ...rangoDe(valor, hoy), agrupar: '' });
  };

  return (
    <div className="filtros-informe">
      <SegmentedControl etiqueta="Periodo" valor={periodo} onCambiar={escogerPeriodo} opciones={PERIODOS} className="filtros-informe__periodos" />

      <div className="filtros-informe__campos">
        {periodo === 'personalizado' && (
          <>
            <Input etiqueta="Desde" type="date" max={filtros.hasta || hoy} value={filtros.desde} onChange={(e) => onCambiar({ desde: e.target.value })} />
            <Input etiqueta="Hasta" type="date" min={filtros.desde || undefined} max={hoy} value={filtros.hasta} onChange={(e) => onCambiar({ hasta: e.target.value })} />
          </>
        )}
        <Select
          etiqueta="Agrupar"
          value={filtros.agrupar}
          onChange={(e) => onCambiar({ agrupar: e.target.value })}
          opciones={[
            { valor: '', etiqueta: 'Automático' },
            { valor: 'dia', etiqueta: 'Por día' },
            { valor: 'mes', etiqueta: 'Por mes' },
            { valor: 'anio', etiqueta: 'Por año' }
          ]}
        />
        {CON_LIMITE.includes(tipo) && (
          <Select
            etiqueta="Mostrar"
            value={filtros.limite}
            onChange={(e) => onCambiar({ limite: e.target.value })}
            opciones={[
              { valor: '', etiqueta: '20 por lista' },
              { valor: '10', etiqueta: '10 por lista' },
              { valor: '50', etiqueta: '50 por lista' },
              { valor: '100', etiqueta: '100 por lista' }
            ]}
          />
        )}
      </div>
    </div>
  );
}

export default FiltrosInforme;
