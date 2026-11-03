// Todas las rutas de la API en un solo lugar. Los services de cada módulo las usan.

export const ENDPOINTS = {
  salud: '/salud',
  dashboard: '/dashboard',

  auth: {
    login: '/auth/login',
    perfil: '/auth/perfil',
    cambiarPassword: '/auth/cambiar-password'
  },

  permisos: '/permisos',

  roles: '/roles',
  rol: (id) => `/roles/${id}`,
  rolPermisos: (id) => `/roles/${id}/permisos`,

  configuracion: '/configuracion',
  configuracionPublica: '/configuracion/publica',
  configuracionLogo: '/configuracion/logo',

  metodosPago: '/metodos-pago',
  metodoPago: (id) => `/metodos-pago/${id}`,
  metodoPagoEstado: (id) => `/metodos-pago/${id}/estado`,

  categorias: '/categorias',
  categoria: (id) => `/categorias/${id}`,
  marcas: '/marcas',
  marca: (id) => `/marcas/${id}`,

  productos: '/productos',
  producto: (id) => `/productos/${id}`,
  productoPorCodigo: (codigo) => `/productos/codigo/${encodeURIComponent(codigo)}`,
  productoCompatibilidades: (id) => `/productos/${id}/compatibilidades`,
  productoEstado: (id) => `/productos/${id}/estado`,
  productoImagen: (id) => `/productos/${id}/imagen`,
  sugerenciasMoto: '/productos/compatibilidades/sugerencias',
  productosExportar: '/productos/exportar',
  productosPlantilla: '/productos/importar/plantilla',
  productosImportar: '/productos/importar',

  inventarioAjustes: '/inventario/ajustes',
  inventarioMovimientos: '/inventario/movimientos',
  inventarioAlertas: '/inventario/alertas',
  inventarioValorizado: '/inventario/valorizado',

  proveedores: '/proveedores',
  proveedor: (id) => `/proveedores/${id}`,
  proveedorEstado: (id) => `/proveedores/${id}/estado`,
  proveedorEstadoCuenta: (id) => `/proveedores/${id}/estado-cuenta`,

  compras: '/compras',
  compra: (id) => `/compras/${id}`,
  compraAnular: (id) => `/compras/${id}/anular`,

  cuentasPorPagar: '/cuentas-por-pagar',
  cuentasPorPagarResumen: '/cuentas-por-pagar/resumen',
  cuentaPorPagar: (id) => `/cuentas-por-pagar/${id}`,
  cuentaPorPagarPagos: (id) => `/cuentas-por-pagar/${id}/pagos`,
  pagoProveedorAnular: (id) => `/pagos-proveedor/${id}/anular`,

  cajaActual: '/caja/actual',
  cajaAbrir: '/caja/abrir',
  cajaTurnos: '/caja/turnos',
  cajaTurno: (id) => `/caja/turnos/${id}`,
  cajaTurnoCerrar: (id) => `/caja/turnos/${id}/cerrar`,
  cajaTurnoConfirmar: (id) => `/caja/turnos/${id}/confirmar`,
  cajaTurnoMovimientos: (id) => `/caja/turnos/${id}/movimientos`,
  cajaMovimientoAnular: (id) => `/caja/movimientos/${id}/anular`,
  cajaCuadre: '/caja/cuadre',
  cajaCuadreExportar: '/caja/cuadre/exportar',
  cajas: '/cajas',

  clientes: '/clientes',
  cliente: (id) => `/clientes/${id}`,

  ventas: '/ventas',
  venta: (id) => `/ventas/${id}`,
  ventaAnular: (id) => `/ventas/${id}/anular`,
  ventaComprobante: (id) => `/ventas/${id}/comprobante`,
  ventaEnviar: (id) => `/ventas/${id}/enviar`,
  ventasResumen: '/ventas/resumen',

  usuarios: '/usuarios',
  usuario: (id) => `/usuarios/${id}`,
  usuarioEstado: (id) => `/usuarios/${id}/estado`,
  usuarioPassword: (id) => `/usuarios/${id}/password`
};
