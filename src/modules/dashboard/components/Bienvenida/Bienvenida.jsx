import { useEffect, useState } from 'react';
import Avatar from '../../../../components/Avatar/Avatar';
import { useAuth } from '../../../../hooks/useAuth';
import { useNegocio } from '../../../../hooks/useNegocio';
import { formatearFechaLarga, formatearHora, hoyBogota } from '../../../../utils/fechas';
import './Bienvenida.css';

// Saludo según la hora de Colombia
const saludo = () => {
  const hora = Number(new Date().toLocaleTimeString('en-GB', { timeZone: 'America/Bogota', hour: '2-digit', hour12: false }));
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
};

/**
 * Tarjeta de bienvenida del inicio: saludo, negocio (logo y nombre) y reloj en vivo.
 */
function Bienvenida() {
  const { usuario } = useAuth();
  const { nombreNegocio, logo } = useNegocio();
  const [ahora, setAhora] = useState(() => new Date());

  useEffect(() => {
    const intervalo = setInterval(() => setAhora(new Date()), 15000);
    return () => clearInterval(intervalo);
  }, []);

  const primerNombre = usuario.nombre.split(' ')[0];

  return (
    <section className="bienvenida">
      <div className="bienvenida__text">
        <p className="bienvenida__date">{formatearFechaLarga(hoyBogota())}</p>
        <h1 className="bienvenida__title">{saludo()}, {primerNombre}</h1>
        <p className="bienvenida__subtitle">Bienvenido a <strong>{nombreNegocio}</strong></p>
      </div>

      <div className="bienvenida__side">
        {logo
          ? <img src={logo} alt={`Logo de ${nombreNegocio}`} className="bienvenida__logo" />
          : <Avatar nombre={nombreNegocio} tamano="lg" />}
        <p className="bienvenida__clock tabular" aria-label="Hora actual">{formatearHora(ahora)}</p>
      </div>
    </section>
  );
}

export default Bienvenida;
