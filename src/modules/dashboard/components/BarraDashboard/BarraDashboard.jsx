import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../../components/Button/Button';
import Badge from '../../../../components/Badge/Badge';
import { usePermiso } from '../../../../hooks/usePermiso';
import { PERMISOS } from '../../../../utils/permisos';
import { cx } from '../../../../utils/clases';
import './BarraDashboard.css';

// "hace un momento", "hace 3 min"
const haceCuanto = (fecha, ahora) => {
  if (!fecha) return '';
  const minutos = Math.floor((ahora - fecha) / 60000);
  if (minutos < 1) return 'hace un momento';
  return `hace ${minutos} min`;
};

/**
 * Barra del dashboard: de quién son las cifras, cuándo se actualizaron (con botón para
 * actualizar ya) y el botón grande de nueva venta.
 */
function BarraDashboard({ alcance, actualizado, actualizando, onActualizar }) {
  const navegar = useNavigate();
  const puedeVender = usePermiso(PERMISOS.VENTAS_CREAR);
  const [ahora, setAhora] = useState(() => Date.now());

  // El texto "hace X min" avanza solo
  useEffect(() => {
    const intervalo = setInterval(() => setAhora(Date.now()), 30000);
    return () => clearInterval(intervalo);
  }, []);

  return (
    <div className="barra-dashboard">
      <div className="barra-dashboard__estado">
        <Badge variante={alcance === 'propio' ? 'accent' : 'primary'} punto>{alcance === 'propio' ? 'Tus ventas' : 'Todo el negocio'}</Badge>
        <button type="button" className="barra-dashboard__actualizar" onClick={onActualizar} disabled={actualizando} aria-label="Actualizar ahora">
          <span className={cx('barra-dashboard__icono', actualizando && 'barra-dashboard__icono--girando')} aria-hidden="true">↻</span>
          {actualizando ? 'Actualizando…' : `Actualizado ${haceCuanto(actualizado, ahora)}`}
        </button>
      </div>
      {puedeVender && (
        <Button tamano="lg" icono="cart" onClick={() => navegar('/pos')} className="barra-dashboard__vender">Nueva venta</Button>
      )}
    </div>
  );
}

export default BarraDashboard;
