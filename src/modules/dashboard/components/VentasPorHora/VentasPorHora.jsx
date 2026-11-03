import { useNavigate } from 'react-router-dom';
import Card from '../../../../components/Card/Card';
import Button from '../../../../components/Button/Button';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import GraficaArea from '../../../../components/GraficaArea/GraficaArea';
import { usePermiso } from '../../../../hooks/usePermiso';
import { PERMISOS } from '../../../../utils/permisos';
import './VentasPorHora.css';

// 14 → "2 p. m."
const etiquetaHora = (h) => {
  const hora = Number(h);
  if (hora === 0) return '12 a. m.';
  if (hora === 12) return '12 p. m.';
  return hora < 12 ? `${hora} a. m.` : `${hora - 12} p. m.`;
};

/**
 * Gráfica principal: ventas por hora de hoy (área con degradado) y ayer (línea punteada).
 * Muestra solo el rango útil: de las 7 a. m. (o la primera venta) a las 7 p. m. (o la última
 * venta / la hora actual). Sin ventas hoy ni ayer, invita a ir al punto de venta.
 */
function VentasPorHora({ datos, cargando }) {
  const navegar = useNavigate();
  const puedeVender = usePermiso(PERMISOS.VENTAS_CREAR);

  if (cargando) {
    return <Card titulo="Ventas por hora"><Skeleton forma="rectangulo" alto="16rem" /></Card>;
  }

  const horas = datos.porHora;
  const conDatos = horas.filter((h) => (h.hoy ?? 0) > 0 || h.ayer > 0).map((h) => h.hora);
  const horaActual = horas.filter((h) => h.hoy !== null).length - 1;
  const desde = Math.min(7, ...conDatos);
  const hasta = Math.max(19, horaActual, ...conDatos);
  const rango = horas.slice(desde, hasta + 1);
  const sinVentas = conDatos.length === 0;

  return (
    <Card titulo="Ventas por hora" descripcion="Hoy comparado con ayer" className="ventas-por-hora">
      {sinVentas ? (
        <EmptyState
          compacto
          icono="chart"
          titulo="Aún no hay ventas hoy"
          descripcion="La gráfica se llena sola con cada venta"
          accion={puedeVender && <Button icono="cart" onClick={() => navegar('/pos')}>Ir al punto de venta</Button>}
        />
      ) : (
        <GraficaArea
          datos={rango}
          ejeX="hora"
          formatoEjeX={etiquetaHora}
          alto={280}
          etiqueta="Gráfica de ventas por hora de hoy y de ayer"
          series={[
            { clave: 'hoy', nombre: 'Hoy' },
            { clave: 'ayer', nombre: 'Ayer', tipo: 'linea', punteada: true, color: 'var(--chart-6)' }
          ]}
        />
      )}
    </Card>
  );
}

export default VentasPorHora;
