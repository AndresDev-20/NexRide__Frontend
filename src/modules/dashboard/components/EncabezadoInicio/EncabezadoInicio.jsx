import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../../components/Button/Button';
import Icon from '../../../../components/Icon/Icon';
import { useAuth } from '../../../../hooks/useAuth';
import { usePermiso } from '../../../../hooks/usePermiso';
import { PERMISOS } from '../../../../utils/permisos';
import { formatearFechaLarga, hoyBogota } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import SelectorPeriodo from '../SelectorPeriodo/SelectorPeriodo';
import './EncabezadoInicio.css';

// Saludo según la hora de Colombia
const saludo = () => {
  const hora = Number(new Date().toLocaleTimeString('en-GB', { timeZone: 'America/Bogota', hour: '2-digit', hour12: false }));
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
};

// "hace un momento", "hace 3 min"
const haceCuanto = (fecha, ahora) => {
  if (!fecha) return '';
  const minutos = Math.floor((ahora - fecha) / 60000);
  return minutos < 1 ? 'hace un momento' : `hace ${minutos} min`;
};

/**
 * Encabezado del inicio: saludo, título, fecha, de quién son las cifras, cuándo se actualizaron
 * (con botón para actualizar ya), el selector de periodo y el botón de nueva venta.
 * Sin dashboard (`filtro` no llega) queda solo el saludo, la fecha y la nueva venta.
 */
function EncabezadoInicio({ filtro, onFiltro, alcance, actualizado, actualizando, onActualizar }) {
  const navegar = useNavigate();
  const { usuario } = useAuth();
  const puedeVender = usePermiso(PERMISOS.VENTAS_CREAR);
  const [ahora, setAhora] = useState(() => Date.now());

  // El texto "hace X min" avanza solo
  useEffect(() => {
    const intervalo = setInterval(() => setAhora(Date.now()), 30000);
    return () => clearInterval(intervalo);
  }, []);

  const conDashboard = Boolean(filtro);

  return (
    <header className="encabezado-inicio">
      <div className="encabezado-inicio__textos">
        <p className="encabezado-inicio__saludo">{saludo()}, {usuario.nombre.split(' ')[0]}</p>
        <h1 className="encabezado-inicio__titulo">Inicio</h1>
        <div className="encabezado-inicio__chips">
          <span className="encabezado-inicio__chip">
            <Icon nombre="clock" tamano={14} /> {formatearFechaLarga(hoyBogota())}
          </span>
          {alcance && (
            <span className={cx('encabezado-inicio__chip', 'encabezado-inicio__chip--alcance')}>
              <Icon nombre={alcance === 'propio' ? 'user' : 'store'} tamano={14} /> {alcance === 'propio' ? 'Solo tus ventas' : 'Todo el negocio'}
            </span>
          )}
          {conDashboard && (
            <button type="button" className="encabezado-inicio__chip encabezado-inicio__actualizar" onClick={onActualizar} disabled={actualizando} aria-label="Actualizar ahora">
              <Icon nombre="refresh" tamano={14} className={cx('encabezado-inicio__icono', actualizando && 'encabezado-inicio__icono--girando')} />
              {actualizando ? 'Actualizando…' : `Actualizado ${haceCuanto(actualizado, ahora)}`}
            </button>
          )}
        </div>
      </div>

      {puedeVender && (
        <Button tamano="lg" icono="cart" onClick={() => navegar('/pos')} className="encabezado-inicio__vender">Nueva venta</Button>
      )}
      {conDashboard && <div className="encabezado-inicio__periodo"><SelectorPeriodo valor={filtro} onCambiar={onFiltro} /></div>}
    </header>
  );
}

export default EncabezadoInicio;
