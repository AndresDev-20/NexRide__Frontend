import Card from '../../../../components/Card/Card';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import GraficaArea from '../../../../components/GraficaArea/GraficaArea';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { etiquetaCorta, etiquetaLarga, textoPeriodo } from '../../utils/periodo';
import './GraficaVentasGanancia.css';

const UNIDAD = { hora: 'hora', dia: 'día', mes: 'mes' };

/**
 * Gráfica grande del inicio: ventas y utilidad bruta (ventas − costo) del periodo, por hora,
 * día o mes según el periodo. Arriba, el total, el mejor momento y el promedio.
 * Sin permiso de costos solo se dibujan las ventas.
 */
function GraficaVentasGanancia({ periodo, alcance, cargando }) {
  if (cargando) {
    return (
      <Card titulo="Ventas y ganancia" className="grafica-ventas">
        <Skeleton forma="rectangulo" alto="18rem" />
      </Card>
    );
  }

  const { serie, agrupar, actual } = periodo;
  const conUtilidad = actual.ganancia !== undefined;
  const conDatos = serie.filter((p) => p.total !== null);
  const mejor = conDatos.reduce((m, p) => (p.total > (m?.total ?? 0) ? p : m), null);
  const activos = conDatos.filter((p) => p.total > 0).length;
  const series = [
    { clave: 'total', nombre: 'Ventas', color: 'var(--chart-1)' },
    ...(conUtilidad ? [{ clave: 'utilidad', nombre: 'Utilidad bruta', color: 'var(--chart-2)' }] : [])
  ];

  return (
    <Card
      titulo="Ventas y ganancia"
      descripcion={`${alcance === 'propio' ? 'Tus ventas' : 'Todo el negocio'} · ${textoPeriodo(periodo)}`}
      acciones={(
        <ul className="grafica-ventas__leyenda">
          {series.map((s) => (
            <li key={s.clave}><span className="grafica-ventas__punto" style={{ background: s.color }} />{s.nombre}</li>
          ))}
        </ul>
      )}
      className="grafica-ventas"
    >
      <dl className="grafica-ventas__resumen">
        <div>
          <dt>Vendido</dt>
          <dd className="tabular">{formatoMoneda(actual.total)}</dd>
        </div>
        {conUtilidad && (
          <div>
            <dt>Utilidad bruta</dt>
            <dd className="tabular">{formatoMoneda(actual.total - actual.costo)}</dd>
          </div>
        )}
        <div>
          <dt>Mejor {UNIDAD[agrupar]}</dt>
          <dd>{mejor ? <>{etiquetaCorta(agrupar)(mejor.clave)} <small className="tabular">{formatoMoneda(mejor.total)}</small></> : '—'}</dd>
        </div>
        <div>
          <dt>Promedio por {UNIDAD[agrupar]} con ventas</dt>
          <dd className="tabular">{activos ? formatoMoneda(actual.total / activos) : '—'} <small>{formatoNumero(activos)} con ventas</small></dd>
        </div>
      </dl>

      {actual.total === 0 ? (
        <EmptyState compacto icono="chart" titulo="Sin ventas en este periodo" descripcion="La gráfica se llena sola con cada venta" />
      ) : (
        <GraficaArea
          key={`${periodo.clave}-${periodo.desde}`}
          datos={serie}
          series={series}
          ejeX="clave"
          formatoEjeX={etiquetaCorta(agrupar)}
          formatoEtiqueta={etiquetaLarga(agrupar)}
          leyenda={false}
          alto={300}
          etiqueta={`Gráfica de ventas ${textoPeriodo(periodo)}`}
        />
      )}
    </Card>
  );
}

export default GraficaVentasGanancia;
