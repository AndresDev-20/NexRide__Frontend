import PrimerosPasos from '../PrimerosPasos/PrimerosPasos';
import AccesosRapidos from '../AccesosRapidos/AccesosRapidos';
import EstadoSistema from '../EstadoSistema/EstadoSistema';
import BarraDashboard from '../BarraDashboard/BarraDashboard';
import KpisDashboard from '../KpisDashboard/KpisDashboard';
import VentasPorHora from '../VentasPorHora/VentasPorHora';
import TendenciaVentas from '../TendenciaVentas/TendenciaVentas';
import MediosPago from '../MediosPago/MediosPago';
import RankingsDashboard from '../RankingsDashboard/RankingsDashboard';
import PanelAlertas from '../PanelAlertas/PanelAlertas';
import CajaHoy from '../CajaHoy/CajaHoy';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import { useDashboard } from '../../hooks/useDashboard';
import './TableroDashboard.css';

/**
 * El dashboard del inicio (solo se monta con dashboard.ver, así los datos se piden solo entonces):
 * - Barra (de quién son las cifras, última actualización, nueva venta) y 4 indicadores.
 * - Ventas por hora, tendencia de 7/30 días, medios de pago, lo más vendido y vendedores.
 * - Al lado: caja, alertas, accesos rápidos compactos, primeros pasos y estado del sistema.
 * Se actualiza solo cada minuto y al volver a la pestaña (useDashboard).
 */
function TableroDashboard({ puedeConfigurar }) {
  const { datos, error, cargando, actualizando, actualizado, recargar } = useDashboard();

  if (error && !datos) {
    return <EmptyState variante="error" descripcion={error.message} onReintentar={recargar} />;
  }

  return (
    <div className="tablero-dashboard">
      <BarraDashboard alcance={datos?.alcance} actualizado={actualizado} actualizando={actualizando} onActualizar={recargar} />
      <KpisDashboard datos={datos} cargando={cargando} />

      <div className="tablero-dashboard__grid">
        <div className="tablero-dashboard__main">
          <VentasPorHora datos={datos} cargando={cargando} />
          <div className="tablero-dashboard__fila">
            <TendenciaVentas datos={datos} cargando={cargando} />
            <MediosPago datos={datos} cargando={cargando} />
          </div>
          <RankingsDashboard datos={datos} cargando={cargando} />
        </div>

        <aside className="tablero-dashboard__side">
          {datos && <CajaHoy caja={datos.caja} />}
          {datos && <PanelAlertas datos={datos} />}
          <AccesosRapidos compacto />
          {puedeConfigurar && <PrimerosPasos />}
          <EstadoSistema />
        </aside>
      </div>
    </div>
  );
}

export default TableroDashboard;
