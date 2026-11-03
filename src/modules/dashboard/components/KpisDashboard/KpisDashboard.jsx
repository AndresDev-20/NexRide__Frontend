import StatCard from '../../../../components/StatCard/StatCard';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import './KpisDashboard.css';

// Tendencia frente a ayer a la misma hora (sin datos de ayer no se muestra)
const tendencia = (valor) => (valor === null || valor === undefined ? undefined : { valor, texto: 'vs. ayer' });

/**
 * Las 4 tarjetas principales con contador animado y la variación frente a ayer a la misma hora:
 * vendido, ventas, ticket promedio y utilidad (o el efectivo en caja si no se ven costos).
 */
function KpisDashboard({ datos, cargando }) {
  const hoy = datos?.hoy;
  const v = datos?.variaciones ?? {};
  const conUtilidad = hoy?.utilidad !== undefined;

  return (
    <section className="kpis-dashboard" aria-label="Indicadores de hoy">
      <StatCard titulo="Vendido hoy" valor={hoy?.total ?? 0} formato="moneda" icono="trending-up" color="success" tendencia={tendencia(v.total)} cargando={cargando} />
      <StatCard titulo="Ventas" valor={hoy?.ventas ?? 0} icono="receipt" tendencia={tendencia(v.ventas)} cargando={cargando} />
      <StatCard titulo="Ticket promedio" valor={hoy?.ticketPromedio ?? 0} formato="moneda" icono="cart" color="accent" tendencia={tendencia(v.ticketPromedio)} cargando={cargando} />
      {conUtilidad || cargando ? (
        <StatCard titulo="Utilidad de hoy" valor={hoy?.utilidad ?? 0} formato="moneda" icono="wallet" color="warning" tendencia={tendencia(v.utilidad)} cargando={cargando} />
      ) : (
        <StatCard
          titulo={datos?.caja?.abierta ? 'Efectivo en caja' : 'Vendido ayer'}
          valor={datos?.caja?.abierta ? datos.caja.esperado : datos?.ayer?.totalDia ?? 0}
          formato="moneda"
          icono="wallet"
          color="warning"
        />
      )}
      {!cargando && datos?.ayer?.totalDia > 0 && (
        <p className="kpis-dashboard__nota">Ayer se vendieron {formatoMoneda(datos.ayer.totalDia)} en todo el día</p>
      )}
    </section>
  );
}

export default KpisDashboard;
