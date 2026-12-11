// Ayudantes de la pantalla de auditoría: colores, íconos, fechas y cómo mostrar un valor
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import { aFecha, formatearFechaLarga, hoyBogota, sumarDias, ZONA_HORARIA } from '../../../utils/fechas';

// Tipo de acción → color (modificador BEM) y nombre para la leyenda
export const TIPOS = {
  crear: { etiqueta: 'Crear', icono: 'plus' },
  editar: { etiqueta: 'Editar', icono: 'edit' },
  peligro: { etiqueta: 'Anular o eliminar', icono: 'trash' },
  dinero: { etiqueta: 'Caja y stock', icono: 'wallet' },
  seguridad: { etiqueta: 'Seguridad', icono: 'shield' }
};

// Íconos más precisos para algunas acciones (si no, el del tipo)
const ICONOS_ACCION = {
  anular: 'alert-circle',
  anular_abono: 'alert-circle',
  anular_pago: 'alert-circle',
  anular_movimiento_caja: 'alert-circle',
  desactivar: 'eye-off',
  activar: 'eye',
  login: 'key',
  login_fallido: 'lock',
  cambiar_password: 'key',
  restablecer_password: 'key',
  asignar_permisos: 'shield',
  editar_perfil: 'user',
  ajustar_stock: 'box',
  cambiar_precio: 'tag',
  importar: 'upload',
  cambiar_imagen: 'image',
  quitar_imagen: 'image',
  cambiar_logo: 'image',
  quitar_logo: 'image',
  enviar_comprobante: 'file',
  editar_compatibilidades: 'motorcycle',
  abonar: 'credit-card',
  pagar: 'credit-card',
  confirmar_caja: 'check-circle'
};

export const iconoDe = (registro) => ICONOS_ACCION[registro.accion] ?? TIPOS[registro.tipo]?.icono ?? 'history';

// Fecha 'AAAA-MM-DD' en Colombia de lo que mande la API
export const diaDe = (valor) => aFecha(valor)?.toLocaleDateString('sv-SE', { timeZone: ZONA_HORARIA }) ?? '';

// "Hoy", "Ayer" o "2 de diciembre de 2026" para agrupar la línea de tiempo
export const tituloDia = (dia) => {
  const hoy = hoyBogota();
  if (dia === hoy) return 'Hoy';
  if (dia === sumarDias(hoy, -1)) return 'Ayer';
  return formatearFechaLarga(dia);
};

// Agrupa las filas (ya ordenadas de la más reciente a la más antigua) por día
export const agruparPorDia = (registros) => registros.reduce((grupos, r) => {
  const dia = diaDe(r.fecha);
  const ultimo = grupos.at(-1);
  if (ultimo?.dia === dia) ultimo.registros.push(r);
  else grupos.push({ dia, titulo: tituloDia(dia), registros: [r] });
  return grupos;
}, []);

// Campos que guardan dinero: se muestran como $ 38.000
const ES_DINERO = /(precio|costo|total|valor|monto|saldo|subtotal|descuento|diferencia|abono|efectivo|cambio)/i;

/**
 * Valor de un campo para leer: dinero con formato, Sí/No, "vacío", listas y objetos cortos.
 * El JSON completo queda en "Ver datos técnicos".
 */
export const textoValor = (campo, valor) => {
  if (valor === null || valor === undefined || valor === '') return 'vacío';
  if (typeof valor === 'boolean') return valor ? 'Sí' : 'No';
  if (typeof valor === 'number' || (typeof valor === 'string' && /^-?\d+(\.\d+)?$/.test(valor))) {
    return ES_DINERO.test(campo) ? formatoMoneda(valor) : formatoNumero(valor);
  }
  if (Array.isArray(valor)) {
    if (!valor.length) return 'ninguno';
    const nombres = valor.map((v) => (typeof v === 'object' ? v?.nombre ?? v?.codigo ?? JSON.stringify(v) : String(v)));
    return nombres.length > 6 ? `${nombres.slice(0, 6).join(', ')} y ${nombres.length - 6} más` : nombres.join(', ');
  }
  if (typeof valor === 'object') return valor.nombre ?? JSON.stringify(valor);
  return String(valor);
};

// Ruta del registro tocado, para el botón "Abrir" del detalle (si tiene pantalla propia)
const RUTAS = {
  ventas: (id) => `/ventas/${id}`,
  compras: (id) => `/compras/${id}`,
  productos: (id) => `/inventario/productos/${id}`,
  clientes: (id) => `/clientes/${id}`,
  proveedores: (id) => `/compras/proveedores/${id}`,
  gastos: (id) => `/gastos/${id}`,
  turnos_caja: (id) => `/caja/turnos/${id}`,
  roles: (id) => `/administracion/roles/${id}`
};

export const rutaRegistro = (registro) => (registro.entidadId && RUTAS[registro.entidad] && registro.accion !== 'eliminar'
  ? RUTAS[registro.entidad](registro.entidadId)
  : null);
