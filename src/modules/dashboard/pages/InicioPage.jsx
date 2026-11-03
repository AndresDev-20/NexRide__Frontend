import Bienvenida from '../components/Bienvenida/Bienvenida';
import AccesosRapidos from '../components/AccesosRapidos/AccesosRapidos';
import EstadoSistema from '../components/EstadoSistema/EstadoSistema';
import TableroDashboard from '../components/TableroDashboard/TableroDashboard';
import { usePermiso } from '../../../hooks/usePermiso';
import { PERMISOS } from '../../../utils/permisos';
import './InicioPage.css';

/**
 * Inicio: bienvenida y el dashboard (TableroDashboard). Sin dashboard.ver queda el inicio
 * simple: accesos rápidos y estado del sistema.
 */
function InicioPage() {
  const puedeVerDashboard = usePermiso(PERMISOS.DASHBOARD_VER);
  const puedeConfigurar = usePermiso(PERMISOS.CONFIGURACION_VER);

  return (
    <div className="inicio-page">
      <Bienvenida />
      {puedeVerDashboard ? (
        <TableroDashboard puedeConfigurar={puedeConfigurar} />
      ) : (
        <>
          <AccesosRapidos />
          <EstadoSistema />
        </>
      )}
    </div>
  );
}

export default InicioPage;
