import { useEffect, useState } from 'react';
import { cx } from '../../../../utils/clases';
import './LineaHorarioCaja.css';

// "08:30" → minutos desde la medianoche
const aMinutos = (hora) => {
  const [h, m] = String(hora || '00:00').split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

// Hora actual de Colombia en minutos
const minutosAhora = () => {
  const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'America/Bogota', hour12: false }).split(':').map(Number);
  return h * 60 + m;
};

const DIA = 24 * 60;
const MARCAS = [0, 6, 12, 18, 24];

/**
 * Línea del día (0 a 24 h) con el horario de la caja resaltado y una marca de la hora actual.
 * Solo es visual: ayuda a ver de un vistazo cuándo abre y cierra la caja.
 */
function LineaHorarioCaja({ horaApertura, horaCierre, aperturaAutomatica, cierreAutomatico }) {
  const [ahora, setAhora] = useState(minutosAhora);

  useEffect(() => {
    const intervalo = setInterval(() => setAhora(minutosAhora()), 60000);
    return () => clearInterval(intervalo);
  }, []);

  const inicio = aMinutos(horaApertura);
  const fin = aMinutos(horaCierre);
  const valido = inicio < fin;
  const abiertaAhora = valido && ahora >= inicio && ahora < fin;

  return (
    <div className="linea-caja">
      <div className="linea-caja__track">
        {valido && (
          <span
            key={`${inicio}-${fin}`}
            className="linea-caja__open"
            style={{ left: `${(inicio / DIA) * 100}%`, width: `${((fin - inicio) / DIA) * 100}%` }}
          />
        )}
        <span className="linea-caja__now" style={{ left: `${(ahora / DIA) * 100}%` }} title="Ahora" />
      </div>
      <div className="linea-caja__scale" aria-hidden="true">
        {MARCAS.map((h) => <span key={h} style={{ left: `${(h / 24) * 100}%` }}>{h} h</span>)}
      </div>
      <p className="linea-caja__legend">
        {valido ? (
          <>
            Abre a las <strong>{horaApertura}</strong> {aperturaAutomatica ? '(automático)' : '(manual)'} y cierra a las <strong>{horaCierre}</strong> {cierreAutomatico ? '(automático)' : '(manual)'}.
            <span className={cx('linea-caja__state', abiertaAhora && 'linea-caja__state--open')}>
              {abiertaAhora ? 'Dentro del horario' : 'Fuera del horario'}
            </span>
          </>
        ) : 'La hora de apertura debe ser antes de la de cierre.'}
      </p>
    </div>
  );
}

export default LineaHorarioCaja;
