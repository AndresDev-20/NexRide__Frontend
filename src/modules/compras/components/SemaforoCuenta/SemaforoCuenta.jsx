import Badge from '../../../../components/Badge/Badge';
import { formatoNumero } from '../../../../utils/formatoMoneda';

const dias = (n) => `${formatoNumero(Math.abs(n))} día${Math.abs(n) === 1 ? '' : 's'}`;

// Texto y color de cada estado. "vencida" late para llamar la atención
const ESTADOS = {
  al_dia: (c) => ({ variante: 'success', texto: c.diasParaVencer === 0 ? 'Vence hoy' : `Al día · ${dias(c.diasParaVencer)}` }),
  por_vencer: (c) => ({ variante: 'warning', texto: c.diasParaVencer === 0 ? 'Vence hoy' : `Vence en ${dias(c.diasParaVencer)}` }),
  vencida: (c) => ({ variante: 'danger', texto: `Vencida hace ${dias(c.diasParaVencer)}`, pulso: true }),
  pagada: () => ({ variante: 'primary', texto: 'Pagada' }),
  anulada: () => ({ variante: 'neutral', texto: 'Anulada' })
};

/**
 * Semáforo de una cuenta por pagar: verde al día, amarillo por vencer, rojo vencida.
 * `cuenta` debe traer `semaforo` y `diasParaVencer` (los calcula el backend).
 * Con `corto` solo muestra el estado, sin los días.
 */
function SemaforoCuenta({ cuenta, corto = false }) {
  if (!cuenta?.semaforo) return null;
  const { variante, texto, pulso } = ESTADOS[cuenta.semaforo]?.(cuenta) ?? { variante: 'neutral', texto: cuenta.semaforo };
  const textoCorto = { al_dia: 'Al día', por_vencer: 'Por vencer', vencida: 'Vencida' }[cuenta.semaforo];
  return <Badge variante={variante} punto pulso={pulso}>{corto && textoCorto ? textoCorto : texto}</Badge>;
}

export default SemaforoCuenta;
