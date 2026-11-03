import { Suspense, useCallback, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Loader from '../../components/Loader/Loader';
import { useMediaQuery, BREAKPOINTS } from '../../hooks/useMediaQuery';
import { tituloDeRuta } from './menu';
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
 */
function DashboardLayout() {
  const { pathname } = useLocation();
  const esEscritorio = useMediaQuery(BREAKPOINTS.laptop);
  const [colapsado, setColapsado] = useState(leerColapsado);
  const [menuAbierto, setMenuAbierto] = useState(false);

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
    <div className="dashboard-layout">
      <Sidebar
        colapsado={colapsado}
        onAlternarColapso={alternarColapso}
        abiertoMovil={menuAbierto && !esEscritorio}
        onCerrarMovil={cerrarMenu}
        esEscritorio={esEscritorio}
      />
      <div className="dashboard-layout__main">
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
