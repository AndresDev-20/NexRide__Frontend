// Códigos de permiso que usa el frontend. Deben coincidir con el catálogo del backend
// (Backend/src/utils/catalogoPermisos.js). Se agregan aquí a medida que se usan.

export const PERMISOS = {
  DASHBOARD_VER: 'dashboard.ver',

  USUARIOS_VER: 'administracion.usuarios.ver',
  USUARIOS_CREAR: 'administracion.usuarios.crear',
  USUARIOS_EDITAR: 'administracion.usuarios.editar',
  USUARIOS_DESACTIVAR: 'administracion.usuarios.desactivar',
  USUARIOS_RESTABLECER_PASSWORD: 'administracion.usuarios.restablecer_password',
  USUARIOS_ELIMINAR: 'administracion.usuarios.eliminar',

  ROLES_VER: 'administracion.roles.ver',
  AUDITORIA_VER: 'administracion.auditoria.ver',
  ROLES_CREAR: 'administracion.roles.crear',
  ROLES_EDITAR: 'administracion.roles.editar',
  ROLES_ELIMINAR: 'administracion.roles.eliminar',

  CONFIGURACION_VER: 'configuracion.ver',
  CONFIGURACION_EDITAR: 'configuracion.editar',
  PRODUCTOS_VER: 'inventario.productos.ver',
  PRODUCTOS_VER_COSTOS: 'inventario.productos.ver_costos',
  PRODUCTOS_CREAR: 'inventario.productos.crear',
  PRODUCTOS_EDITAR: 'inventario.productos.editar',
  PRODUCTOS_ELIMINAR: 'inventario.productos.eliminar',
  PRODUCTOS_IMPORTAR: 'inventario.productos.importar',
  PRODUCTOS_EXPORTAR: 'inventario.productos.exportar',
  CATEGORIAS_GESTIONAR: 'inventario.categorias.gestionar',
  MARCAS_GESTIONAR: 'inventario.marcas.gestionar',
  AJUSTES_CREAR: 'inventario.ajustes.crear',
  MOVIMIENTOS_VER: 'inventario.movimientos.ver',
  ETIQUETAS_IMPRIMIR: 'inventario.etiquetas.imprimir',
  VALORIZADO_VER: 'inventario.valorizado.ver',
  CONTEOS_CONTAR: 'inventario.conteos.contar',
  CONTEOS_APLICAR: 'inventario.conteos.aplicar',
  VENTAS_CREAR: 'ventas.crear',
  VENTAS_VER: 'ventas.ver',
  VENTAS_VER_TODAS: 'ventas.ver_todas',
  VENTAS_ANULAR: 'ventas.anular',
  VENTAS_DESCUENTOS: 'ventas.descuentos',
  VENTAS_CREDITO: 'ventas.credito',
  VENTAS_FINANCIERA: 'ventas.financiera',
  FINANCIERAS_VER: 'financieras.ver',
  FINANCIERAS_GESTIONAR: 'financieras.gestionar',
  FINANCIERAS_COBROS: 'financieras.cobros',
  PEDIDOS_CREAR: 'pedidos.crear',
  PEDIDOS_COBRAR: 'pedidos.cobrar',
  PEDIDOS_CANCELAR: 'pedidos.cancelar',
  PEDIDOS_VER_TODOS: 'pedidos.ver_todos',
  CLIENTES_VER: 'ventas.clientes.ver',
  CLIENTES_CREAR: 'ventas.clientes.crear',
  CLIENTES_EDITAR: 'ventas.clientes.editar',
  CAJA_VER: 'caja.ver',
  CAJA_ABRIR: 'caja.abrir',
  CAJA_CERRAR: 'caja.cerrar',
  CAJA_CONFIRMAR: 'caja.confirmar',
  CAJA_MOVIMIENTOS: 'caja.movimientos',
  CAJA_HISTORIAL: 'caja.historial',
  CAJA_GESTIONAR: 'caja.gestionar',
  COMPRAS_VER: 'compras.ver',
  COMPRAS_CREAR: 'compras.crear',
  COMPRAS_ANULAR: 'compras.anular',
  PROVEEDORES_VER: 'compras.proveedores.ver',
  PROVEEDORES_CREAR: 'compras.proveedores.crear',
  PROVEEDORES_EDITAR: 'compras.proveedores.editar',
  PROVEEDORES_ELIMINAR: 'compras.proveedores.eliminar',
  CUENTAS_PAGAR_VER: 'compras.cuentas_pagar.ver',
  CUENTAS_PAGAR_ABONAR: 'compras.cuentas_pagar.abonar',
  CARTERA_VER: 'cartera.ver',
  CARTERA_ABONAR: 'cartera.abonar',
  CARTERA_ANULAR_ABONO: 'cartera.anular_abono',
  CARTERA_AGREGAR_DEUDA: 'cartera.agregar_deuda',
  CARTERA_ANULAR_DEUDA: 'cartera.anular_deuda',
  GASTOS_VER: 'gastos.ver',
  GASTOS_CREAR: 'gastos.crear',
  GASTOS_EDITAR: 'gastos.editar',
  GASTOS_ELIMINAR: 'gastos.eliminar',
  GASTOS_PAGAR: 'gastos.pagar',
  INFORMES_VENTAS: 'informes.ventas',
  INFORMES_GANANCIAS: 'informes.ganancias',
  INFORMES_INVENTARIO: 'informes.inventario',
  INFORMES_COMPRAS: 'informes.compras',
  INFORMES_CARTERA: 'informes.cartera',
  INFORMES_CAJA: 'informes.caja',
  INFORMES_EXPORTAR: 'informes.exportar'
};

// Con cualquiera de estos se entra al centro de informes (cada informe exige el suyo)
export const PERMISOS_INFORMES = [
  PERMISOS.INFORMES_VENTAS, PERMISOS.INFORMES_GANANCIAS, PERMISOS.INFORMES_INVENTARIO,
  PERMISOS.INFORMES_COMPRAS, PERMISOS.INFORMES_CARTERA, PERMISOS.INFORMES_CAJA
];

// Módulos que dependen del plan del almacén (el resto va en todos los planes)
const MODULOS_DE_PLAN = {
  compras: 'Compras',
  cartera: 'Cartera',
  financieras: 'Financieras',
  pedidos: 'Pedidos a caja',
  gastos: 'Gastos',
  informes: 'Informes'
};

/**
 * Si un permiso falta porque el plan no incluye su módulo, devuelve el nombre del módulo
 * ("Cartera"); si no (falta por el rol), null. `permiso` puede ser un código o una lista.
 * El código empieza por el módulo: 'cartera.ver' → cartera.
 */
export const moduloFueraDelPlan = (permiso, plan) => {
  if (!plan?.modulos) return null;
  const codigos = Array.isArray(permiso) ? permiso : [permiso];
  const modulo = codigos.map((c) => c.split('.')[0]).find((m) => MODULOS_DE_PLAN[m] && !plan.modulos.includes(m));
  return modulo ? MODULOS_DE_PLAN[modulo] : null;
};
