import { PERMISOS, PERMISOS_INFORMES } from '../../utils/permisos';

/**
 * Menú lateral, organizado en GRUPOS que se abren y se cierran (acordeón) para que no sea largo.
 * - Grupo: { id, titulo, icono, items }. Si al usuario le queda un solo ítem visible, el grupo
 *   se muestra como un enlace directo (por ejemplo Inicio o Informes).
 * - Ítem: { titulo, ruta, icono, permiso, ... }. Cada ítem apunta a una ruta del router.
 *   - `permiso`: el ítem solo aparece si el rol lo tiene (sin permiso = visible para todos).
 *   - `pronto: true`: módulo que aún no existe (se muestra deshabilitado).
 *   - `pedidos: true`: solo aparece si los pedidos a caja están activos. `contador: true` muestra cuántos esperan.
 *   - `sinPedidos: true`: con pedidos activos lo deja de ver quien no cobra pedidos (vende con "Pedido a caja").
 *   - `excluir`: subrutas que tienen su propio ítem (así "Compras" no se marca en /compras/proveedores).
 */
export const MENU = [
  {
    id: 'inicio',
    titulo: 'Inicio',
    icono: 'home',
    items: [{ titulo: 'Inicio', ruta: '/', icono: 'home' }]
  },
  {
    id: 'ventas',
    titulo: 'Ventas',
    icono: 'cart',
    items: [
      { titulo: 'Punto de venta', ruta: '/pos', icono: 'cart', permiso: PERMISOS.VENTAS_CREAR, sinPedidos: true },
      // Solo si los pedidos a caja están activos
      { titulo: 'Pedido a caja', ruta: '/pedidos/nuevo', icono: 'send', permiso: PERMISOS.PEDIDOS_CREAR, pedidos: true },
      { titulo: 'Cobrar pedidos', ruta: '/pedidos/cobrar', icono: 'inbox', permiso: PERMISOS.PEDIDOS_COBRAR, pedidos: true, contador: true },
      { titulo: 'Historial de pedidos', ruta: '/pedidos', icono: 'history', permiso: [PERMISOS.PEDIDOS_CREAR, PERMISOS.PEDIDOS_COBRAR, PERMISOS.PEDIDOS_VER_TODOS], pedidos: true, excluir: ['/pedidos/nuevo', '/pedidos/cobrar'] },
      { titulo: 'Ventas', ruta: '/ventas', icono: 'receipt', permiso: [PERMISOS.VENTAS_VER, PERMISOS.VENTAS_VER_TODAS] },
      { titulo: 'Clientes', ruta: '/clientes', icono: 'users', permiso: PERMISOS.CLIENTES_VER }
    ]
  },
  {
    id: 'caja',
    titulo: 'Caja',
    icono: 'wallet',
    items: [
      { titulo: 'Caja', ruta: '/caja', icono: 'wallet', permiso: PERMISOS.CAJA_VER, excluir: ['/caja/historial'] },
      { titulo: 'Historial de caja', ruta: '/caja/historial', icono: 'history', permiso: PERMISOS.CAJA_HISTORIAL }
    ]
  },
  {
    id: 'inventario',
    titulo: 'Inventario',
    icono: 'box',
    items: [
      { titulo: 'Productos', ruta: '/inventario/productos', icono: 'box', permiso: PERMISOS.PRODUCTOS_VER },
      { titulo: 'Movimientos', ruta: '/inventario/movimientos', icono: 'history', permiso: PERMISOS.MOVIMIENTOS_VER },
      { titulo: 'Conteos', ruta: '/inventario/conteos', icono: 'clipboard-check', permiso: [PERMISOS.CONTEOS_CONTAR, PERMISOS.CONTEOS_APLICAR] },
      { titulo: 'Etiquetas', ruta: '/inventario/etiquetas', icono: 'tag', permiso: PERMISOS.ETIQUETAS_IMPRIMIR },
      { titulo: 'Categorías', ruta: '/inventario/categorias', icono: 'folder', permiso: [PERMISOS.PRODUCTOS_VER, PERMISOS.CATEGORIAS_GESTIONAR] },
      { titulo: 'Marcas', ruta: '/inventario/marcas', icono: 'layers', permiso: [PERMISOS.PRODUCTOS_VER, PERMISOS.MARCAS_GESTIONAR] }
    ]
  },
  {
    id: 'compras',
    titulo: 'Compras',
    icono: 'truck',
    items: [
      { titulo: 'Compras', ruta: '/compras', icono: 'truck', permiso: PERMISOS.COMPRAS_VER, excluir: ['/compras/proveedores', '/compras/cuentas-por-pagar'] },
      { titulo: 'Proveedores', ruta: '/compras/proveedores', icono: 'store', permiso: PERMISOS.PROVEEDORES_VER },
      { titulo: 'Cuentas por pagar', ruta: '/compras/cuentas-por-pagar', icono: 'file', permiso: PERMISOS.CUENTAS_PAGAR_VER }
    ]
  },
  {
    id: 'cartera',
    titulo: 'Cartera y financieras',
    icono: 'credit-card',
    items: [
      { titulo: 'Cartera', ruta: '/cartera', icono: 'credit-card', permiso: PERMISOS.CARTERA_VER, excluir: ['/cartera/recibos'] },
      { titulo: 'Recibos de abono', ruta: '/cartera/recibos', icono: 'file', permiso: PERMISOS.CARTERA_VER },
      { titulo: 'Financieras', ruta: '/financieras', icono: 'bank', permiso: [PERMISOS.FINANCIERAS_VER, PERMISOS.FINANCIERAS_GESTIONAR], excluir: ['/financieras/cobros'] },
      { titulo: 'Cobros a financieras', ruta: '/financieras/cobros', icono: 'inbox', permiso: [PERMISOS.FINANCIERAS_VER, PERMISOS.FINANCIERAS_COBROS] }
    ]
  },
  {
    id: 'gastos',
    titulo: 'Gastos',
    icono: 'receipt',
    items: [
      { titulo: 'Gastos', ruta: '/gastos', icono: 'receipt', permiso: PERMISOS.GASTOS_VER, excluir: ['/gastos/categorias'] },
      { titulo: 'Categorías de gastos', ruta: '/gastos/categorias', icono: 'folder', permiso: PERMISOS.GASTOS_VER }
    ]
  },
  {
    id: 'informes',
    titulo: 'Informes',
    icono: 'chart',
    items: [{ titulo: 'Informes', ruta: '/informes', icono: 'chart', permiso: PERMISOS_INFORMES }]
  },
  {
    id: 'administracion',
    titulo: 'Administración',
    icono: 'shield',
    items: [
      { titulo: 'Usuarios', ruta: '/administracion/usuarios', icono: 'users', permiso: PERMISOS.USUARIOS_VER },
      { titulo: 'Roles', ruta: '/administracion/roles', icono: 'shield', permiso: PERMISOS.ROLES_VER },
      { titulo: 'Auditoría', ruta: '/administracion/auditoria', icono: 'history', permiso: PERMISOS.AUDITORIA_VER },
      { titulo: 'Configuración', ruta: '/configuracion', icono: 'settings', permiso: PERMISOS.CONFIGURACION_VER }
    ]
  }
];

// Solo en desarrollo: acceso al catálogo de componentes
if (import.meta.env.DEV) {
  MENU.push({
    id: 'desarrollo',
    titulo: 'Desarrollo',
    icono: 'layers',
    items: [{ titulo: 'Componentes', ruta: '/dev/componentes', icono: 'layers' }]
  });
}

// Menú con solo lo que el usuario puede ver; los grupos vacíos desaparecen.
// `visible(item)` permite filtros extra (por ejemplo los de pedidos a caja)
export const menuSegunPermisos = (tienePermiso, visible = () => true) => MENU
  .map((grupo) => ({ ...grupo, items: grupo.items.filter((i) => (!i.permiso || tienePermiso(i.permiso)) && visible(i)) }))
  .filter(({ items }) => items.length > 0);

// ¿La ruta actual pertenece a este ítem? (la ruta exacta o una subruta, sin las excluidas)
export const rutaDeItem = (item, pathname) => {
  if (item.ruta === '/') return pathname === '/';
  const coincide = pathname === item.ruta || pathname.startsWith(`${item.ruta}/`);
  return coincide && !(item.excluir ?? []).some((ruta) => pathname.startsWith(ruta));
};

// Id del grupo que contiene la página actual (para abrirlo solo)
export const grupoDeRuta = (menu, pathname) => menu.find((g) => g.items.some((i) => rutaDeItem(i, pathname)))?.id ?? null;

// Títulos de rutas que no están en el menú (el orden importa: el primero que coincida)
const TITULOS_EXTRA = [
  { prefijo: '/administracion/roles/', titulo: 'Roles' },
  { prefijo: '/inventario/productos/', titulo: 'Productos' },
  { prefijo: '/inventario/importar', titulo: 'Importar productos' },
  { prefijo: '/inventario/conteos/', titulo: 'Conteo de inventario' },
  { prefijo: '/compras/nueva', titulo: 'Nueva compra' },
  { prefijo: '/compras/proveedores/', titulo: 'Proveedores' },
  { prefijo: '/compras/cuentas-por-pagar/', titulo: 'Cuentas por pagar' },
  { prefijo: '/compras/', titulo: 'Compras' },
  { prefijo: '/caja/turnos/', titulo: 'Turno de caja' },
  { prefijo: '/clientes/', titulo: 'Clientes' },
  { prefijo: '/cartera/clientes/', titulo: 'Estado de cuenta' },
  { prefijo: '/cartera/', titulo: 'Cartera' },
  { prefijo: '/gastos/', titulo: 'Gastos' },
  { prefijo: '/informes/', titulo: 'Informes' },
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
