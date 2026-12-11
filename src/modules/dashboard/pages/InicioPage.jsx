import EncabezadoInicio from '../components/EncabezadoInicio/EncabezadoInicio';
import AccesosRapidos from '../components/AccesosRapidos/AccesosRapidos';
import EstadoSistema from '../components/EstadoSistema/EstadoSistema';
import TableroDashboard from '../components/TableroDashboard/TableroDashboard';
import { usePermiso } from '../../../hooks/usePermiso';
import { PERMISOS } from '../../../utils/permisos';
import './InicioPage.css';

/**
 * Inicio: el dashboard (TableroDashboard, con su encabezado y selector de periodo).
 * Sin dashboard.ver queda el inicio simple: saludo, accesos rápidos y estado del sistema.
 */
function InicioPage() {
  const puedeVerDashboard = usePermiso(PERMISOS.DASHBOARD_VER);
  const puedeConfigurar = usePermiso(PERMISOS.CONFIGURACION_VER);

  return (
    <div className="inicio-page">
      {puedeVerDashboard ? (
        <TableroDashboard puedeConfigurar={puedeConfigurar} />
      ) : (
        <>
          <EncabezadoInicio />
          <AccesosRapidos />
          <EstadoSistema />
        </>
      )}
    </div>
  );
}

export default InicioPage;
