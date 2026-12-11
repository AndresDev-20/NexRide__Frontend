import { Suspense, useCallback, useLayoutEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Loader from '../../components/Loader/Loader';
import { useMediaQuery, BREAKPOINTS } from '../../hooks/useMediaQuery';
import { tituloDeRuta } from './menu';
import { usePedidosCaja } from '../../modules/pedidos/hooks/usePedidosCaja';
import { useAlertaPedidos } from '../../modules/pedidos/hooks/useAlertaPedidos';
import { useAuth } from '../../hooks/useAuth';
import { cx } from '../../utils/clases';
import BannerSoporte from '../../modules/plataforma/components/BannerSoporte/BannerSoporte';
import { PERMISOS } from '../../utils/permisos';
import './DashboardLayout.css';

const CLAVE_COLAPSADO = 'nexride:sidebar-colapsado';

const leerColapsado = () => {
  try {
    return localStorage.getItem(CLAVE_COLAPSADO) === 'true';
  } catch {
    return false;
  }
};

/**
 * Estructura de las pantallas internas: sidebar + topbar + contenido.
 * Cada página entra con una transición suave (la clave del <main> cambia con la ruta).
 * Aquí se consulta el estado de los pedidos a caja (para el menú) y, a quien cobra pedidos, se le
 * avisa en cualquier pantalla cuando llega uno nuevo.
 */
function DashboardLayout() {
  const { pathname } = useLocation();
  const esEscritorio = useMediaQuery(BREAKPOINTS.laptop);
  const [colapsado, setColapsado] = useState(leerColapsado);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const { usuario, tienePermiso, soporte } = useAuth();
  const pedidos = usePedidosCaja(tienePermiso([PERMISOS.PEDIDOS_CREAR, PERMISOS.PEDIDOS_COBRAR, PERMISOS.PEDIDOS_VER_TODOS]));
  useAlertaPedidos(pedidos, { habilitado: tienePermiso(PERMISOS.PEDIDOS_COBRAR), usuarioId: usuario?.id });

  // Al cambiar de página se arranca siempre desde arriba. Solo cuenta la ruta: cambiar de página
  // de un listado o un filtro (?page=2, ?q=) no mueve la pantalla. 'instant' evita el desplazamiento suave
  // de base.css, y useLayoutEffect lo hace antes de pintar para que no se vea el salto.
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  const alternarColapso = useCallback(() => {
    setColapsado((actual) => {
      try {
        localStorage.setItem(CLAVE_COLAPSADO, String(!actual));
      } catch {
        // Sin almacenamiento: se recuerda solo en esta visita
      }
      return !actual;
    });
  }, []);

  const cerrarMenu = useCallback(() => setMenuAbierto(false), []);

  return (
    <div className={cx('dashboard-layout', soporte && 'dashboard-layout--soporte')}>
      <Sidebar
        colapsado={colapsado}
        onAlternarColapso={alternarColapso}
        abiertoMovil={menuAbierto && !esEscritorio}
        onCerrarMovil={cerrarMenu}
        esEscritorio={esEscritorio}
        pedidos={pedidos}
      />
      <div className="dashboard-layout__main">
        {soporte && <BannerSoporte key={soporte.sesion.id} />}
        <Topbar
          titulo={tituloDeRuta(pathname)}
          onAbrirMenu={() => setMenuAbierto(true)}
          mostrarBotonMenu={!esEscritorio}
        />
        <main key={pathname} className="dashboard-layout__page">
          <Suspense fallback={<Loader texto="Cargando…" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
