// Cómo se ve cada alerta: ícono por módulo y nombre de cada nivel

export const ICONO_MODULO = {
  inventario: 'box',
  compras: 'truck',
  cartera: 'wallet',
  gastos: 'receipt',
  financieras: 'bank',
  caja: 'store',
  pedidos: 'send'
};

// Ícono cuando el tipo pide algo más específico que el del módulo
export const ICONO_TIPO = {
  stock_agotado: 'alert-triangle',
  caja_sin_cerrar: 'lock'
};

export const iconoDe = (alerta) => ICONO_TIPO[alerta.tipo] ?? ICONO_MODULO[alerta.modulo] ?? 'bell';

export const NIVELES = {
  critica: { etiqueta: 'Crítica', plural: 'Críticas' },
  advertencia: { etiqueta: 'Advertencia', plural: 'Advertencias' },
  info: { etiqueta: 'Aviso', plural: 'Avisos' }
};
