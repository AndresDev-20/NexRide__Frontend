import { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import Logo from '../../components/Logo/Logo';
import Icon from '../../components/Icon/Icon';
import Avatar from '../../components/Avatar/Avatar';
import Loader from '../../components/Loader/Loader';
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { cx } from '../../utils/clases';
import './PlataformaLayout.css';

const GRUPOS = [
  {
    titulo: 'General',
    enlaces: [{ a: '/plataforma', fin: true, icono: 'home', etiqueta: 'Inicio' }]
  },
  {
    titulo: 'Nexoon',
    enlaces: [
      { a: '/plataforma/empresas', icono: 'store', etiqueta: 'Almacenes' },
      { a: '/plataforma/servidor', icono: 'server', etiqueta: 'Servidor' },
      { a: '/plataforma/planes', icono: 'layers', etiqueta: 'Planes' },
      { a: '/plataforma/soporte', icono: 'shield', etiqueta: 'Soporte' }
    ]
  }
];

// Título de la barra superior según la ruta
const tituloDe = (ruta) => {
  if (ruta.startsWith('/plataforma/empresas/')) return 'Almacén';
  const enlace = GRUPOS.flatMap((g) => g.enlaces).find((e) => (e.fin ? ruta === e.a : ruta.startsWith(e.a)));
  return enlace?.etiqueta ?? 'Panel de Nexoon';
};

/**
 * Estructura del panel de Nexoon (solo el superadmin): menú lateral oscuro con las secciones,
 * barra superior con el título y el tema, y abajo quién está conectado y el botón para salir.
 * En celular y tablet el menú es un cajón que se abre con el botón de la barra.
 * Aquí no se ven datos del negocio de ningún almacén: solo uso, espacio y estado.
 */
function PlataformaLayout() {
  const { usuario, cerrarSesion } = useAuth();
  const toast = useToast();
  const { pathname } = useLocation();
  const [abierto, setAbierto] = useState(false);
  const [rutaAnterior, setRutaAnterior] = useState(pathname);

  // Al navegar se cierra el cajón del menú (celular)
  if (pathname !== rutaAnterior) {
    setRutaAnterior(pathname);
    setAbierto(false);
  }

  useEffect(() => {
    if (!abierto) return undefined;
    const alTeclear = (e) => e.key === 'Escape' && setAbierto(false);
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [abierto]);

  const salir = () => {
    cerrarSesion();
    toast.info('Cerraste sesión. ¡Hasta pronto!');
  };

  return (
    <div className="plataforma-layout">
      <div
        className={cx('plataforma-layout__fondo', abierto && 'plataforma-layout__fondo--visible')}
        onClick={() => setAbierto(false)}
        aria-hidden="true"
      />

      <aside className={cx('plataforma-layout__menu', abierto && 'plataforma-layout__menu--abierto')} aria-label="Menú del panel">
        <div className="plataforma-layout__marca">
          <Logo />
          <span className="plataforma-layout__etiqueta">Nexoon</span>
        </div>

        <nav className="plataforma-layout__nav">
          {GRUPOS.map((grupo) => (
            <div key={grupo.titulo} className="plataforma-layout__grupo">
              <p className="plataforma-layout__grupo-titulo">{grupo.titulo}</p>
              {grupo.enlaces.map((e) => (
                <NavLink
                  key={e.a}
                  to={e.a}
                  end={e.fin}
                  className={({ isActive }) => cx('plataforma-layout__enlace', isActive && 'plataforma-layout__enlace--activo')}
                >
                  <Icon nombre={e.icono} tamano={19} />
                  <span>{e.etiqueta}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="plataforma-layout__cuenta">
          <Avatar nombre={usuario?.nombre} />
          <span className="plataforma-layout__cuenta-texto">
            <span className="plataforma-layout__cuenta-nombre">{usuario?.nombre}</span>
            <span className="plataforma-layout__cuenta-rol">Plataforma Nexoon</span>
          </span>
          <button type="button" className="plataforma-layout__salir" onClick={salir} aria-label="Cerrar sesión" title="Cerrar sesión">
            <Icon nombre="logout" tamano={18} />
          </button>
        </div>
      </aside>

      <div className="plataforma-layout__principal">
        <header className="plataforma-layout__barra">
          <button type="button" className="plataforma-layout__abrir" onClick={() => setAbierto(true)} aria-label="Abrir menú">
            <Icon nombre="menu" tamano={22} />
          </button>
          <p className="plataforma-layout__titulo">{tituloDe(pathname)}</p>
          <ThemeToggle />
        </header>

        <main key={pathname} className="plataforma-layout__contenido">
          <Suspense fallback={<Loader texto="Cargando…" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default PlataformaLayout;
