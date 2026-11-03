import { PERMISOS } from '../../utils/permisos';

/**
 * Menú lateral. Cada ítem apunta a una ruta del router.
 * - `permiso`: el ítem solo aparece si el rol lo tiene (sin permiso = visible para todos).
 * - `pronto: true`: módulo que aún no existe (se muestra deshabilitado).
 * - `excluir`: subrutas que tienen su propio ítem (así "Compras" no se marca en /compras/proveedores).
 */
export const MENU = [
  {
    seccion: 'General',
    items: [
      { titulo: 'Inicio', ruta: '/', icono: 'home' }
    ]
  },
  {
    seccion: 'Operación',
    items: [
      { titulo: 'Punto de venta', ruta: '/pos', icono: 'cart', permiso: PERMISOS.VENTAS_CREAR },
      { titulo: 'Caja', ruta: '/caja', icono: 'wallet', permiso: PERMISOS.CAJA_VER, excluir: ['/caja/historial'] },
      { titulo: 'Historial de caja', ruta: '/caja/historial', icono: 'history', permiso: PERMISOS.CAJA_HISTORIAL },
      { titulo: 'Ventas', ruta: '/ventas', icono: 'receipt', permiso: [PERMISOS.VENTAS_VER, PERMISOS.VENTAS_VER_TODAS] },
      { titulo: 'Clientes', ruta: '/clientes', icono: 'users', permiso: PERMISOS.CLIENTES_VER }
    ]
  },
  {
    seccion: 'Compras',
    items: [
      { titulo: 'Compras', ruta: '/compras', icono: 'truck', permiso: PERMISOS.COMPRAS_VER, excluir: ['/compras/proveedores', '/compras/cuentas-por-pagar'] },
      { titulo: 'Proveedores', ruta: '/compras/proveedores', icono: 'store', permiso: PERMISOS.PROVEEDORES_VER },
      { titulo: 'Cuentas por pagar', ruta: '/compras/cuentas-por-pagar', icono: 'file', permiso: PERMISOS.CUENTAS_PAGAR_VER }
    ]
  },
  {
    seccion: 'Inventario',
    items: [
      { titulo: 'Productos', ruta: '/inventario/productos', icono: 'box', permiso: PERMISOS.PRODUCTOS_VER },
      { titulo: 'Movimientos', ruta: '/inventario/movimientos', icono: 'history', permiso: PERMISOS.MOVIMIENTOS_VER },
      { titulo: 'Etiquetas', ruta: '/inventario/etiquetas', icono: 'tag', permiso: PERMISOS.ETIQUETAS_IMPRIMIR },
      { titulo: 'Categorías', ruta: '/inventario/categorias', icono: 'folder', permiso: [PERMISOS.PRODUCTOS_VER, PERMISOS.CATEGORIAS_GESTIONAR] },
      { titulo: 'Marcas', ruta: '/inventario/marcas', icono: 'layers', permiso: [PERMISOS.PRODUCTOS_VER, PERMISOS.MARCAS_GESTIONAR] }
    ]
  },
  {
    seccion: 'Finanzas',
    items: [
      { titulo: 'Cartera', ruta: '/cartera', icono: 'credit-card', permiso: PERMISOS.CARTERA_VER, pronto: true },
      { titulo: 'Gastos', ruta: '/gastos', icono: 'receipt', permiso: PERMISOS.GASTOS_VER, pronto: true },
      { titulo: 'Informes', ruta: '/informes', icono: 'chart', permiso: PERMISOS.INFORMES_VENTAS, pronto: true }
    ]
  },
  {
    seccion: 'Administración',
    items: [
      { titulo: 'Usuarios', ruta: '/administracion/usuarios', icono: 'users', permiso: PERMISOS.USUARIOS_VER },
      { titulo: 'Roles', ruta: '/administracion/roles', icono: 'shield', permiso: PERMISOS.ROLES_VER },
      { titulo: 'Configuración', ruta: '/configuracion', icono: 'settings', permiso: PERMISOS.CONFIGURACION_VER }
    ]
  }
];

// Solo en desarrollo: acceso al catálogo de componentes
if (import.meta.env.DEV) {
  MENU.push({
    seccion: 'Desarrollo',
    items: [{ titulo: 'Componentes', ruta: '/dev/componentes', icono: 'layers' }]
  });
}

// Menú con solo lo que el usuario puede ver; las secciones vacías desaparecen
export const menuSegunPermisos = (tienePermiso) => MENU
  .map(({ seccion, items }) => ({ seccion, items: items.filter((i) => !i.permiso || tienePermiso(i.permiso)) }))
  .filter(({ items }) => items.length > 0);

// ¿El ítem va marcado? NavLink lo marca en sus subrutas; `excluir` quita las que tienen ítem propio
export const itemActivo = (item, isActive, pathname) => isActive && !(item.excluir ?? []).some((ruta) => pathname.startsWith(ruta));

// Títulos de rutas que no están en el menú (el orden importa: el primero que coincida)
const TITULOS_EXTRA = [
  { prefijo: '/administracion/roles/', titulo: 'Roles' },
  { prefijo: '/inventario/productos/', titulo: 'Productos' },
  { prefijo: '/inventario/importar', titulo: 'Importar productos' },
  { prefijo: '/compras/nueva', titulo: 'Nueva compra' },
  { prefijo: '/compras/proveedores/', titulo: 'Proveedores' },
  { prefijo: '/compras/cuentas-por-pagar/', titulo: 'Cuentas por pagar' },
  { prefijo: '/compras/', titulo: 'Compras' },
  { prefijo: '/caja/turnos/', titulo: 'Turno de caja' },
  { prefijo: '/clientes/', titulo: 'Clientes' },
  { prefijo: '/ventas/', titulo: 'Ventas' },
  { prefijo: '/perfil', titulo: 'Mi perfil' }
];

// Título de la página actual según la ruta (lo usa el Topbar)
export const tituloDeRuta = (pathname) => {
  for (const { items } of MENU) {
    const item = items.find((i) => i.ruta === pathname);
    if (item) return item.titulo;
  }
  return TITULOS_EXTRA.find((t) => pathname.startsWith(t.prefijo))?.titulo || 'NexRide';
};
