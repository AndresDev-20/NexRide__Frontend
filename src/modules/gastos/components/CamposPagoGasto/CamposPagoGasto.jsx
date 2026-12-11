import { useEffect } from 'react';
import { useWatch } from 'react-hook-form';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import Checkbox from '../../../../components/Checkbox/Checkbox';
import Icon from '../../../../components/Icon/Icon';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { hoyBogota } from '../../../../utils/fechas';
import './CamposPagoGasto.css';

/**
 * Campos del pago de un gasto (dentro de un formulario de react-hook-form): método,
 * referencia si el método la pide, "Sale de la caja" si es efectivo y la fecha de pago.
 * Campos del formulario: metodoPagoId, referencia, desdeCaja, fechaPago.
 * - `caja` = { abierta, efectivo } (de useEstadoCaja). Con la caja cerrada no deja marcar
 *   "Sale de la caja": el pago se registra por fuera de la caja.
 * - Desde la caja el pago sale hoy, así que la fecha solo se pide cuando no sale de la caja.
 * Lo usan GastoModal (casilla "Ya está pagado") y PagoGastoModal.
 */
function CamposPagoGasto({ register, control, setValue, errors, metodos, caja, monto }) {
  const hoy = hoyBogota();
  const [metodoPagoId, desdeCaja] = useWatch({ control, name: ['metodoPagoId', 'desdeCaja'] });
  const metodo = metodos.find((m) => String(m.id) === String(metodoPagoId));
  const esEfectivo = Boolean(metodo?.afectaCaja);
  const cajaCerrada = caja.abierta === false;
  const sale = esEfectivo && desdeCaja && !cajaCerrada;
  const falta = sale && caja.efectivo !== null && Number(monto) > caja.efectivo;

  // Con la caja cerrada, el efectivo no puede salir de ella
  useEffect(() => {
    if (cajaCerrada && desdeCaja) setValue('desdeCaja', false);
  }, [cajaCerrada, desdeCaja, setValue]);

  return (
    <div className="campos-pago-gasto">
      <Select
        etiqueta="Método de pago"
        requerido
        placeholder="Escoge el método"
        opciones={metodos.map((m) => ({ valor: String(m.id), etiqueta: m.nombre }))}
        error={errors.metodoPagoId?.message}
        {...register('metodoPagoId', { required: 'Escoge el método de pago' })}
      />

      {metodo?.requiereReferencia && (
        <Input
          etiqueta="Referencia"
          requerido
          placeholder="Número de la transacción"
          error={errors.referencia?.message}
          {...register('referencia', {
            validate: (v) => !metodo?.requiereReferencia || (v ?? '').trim() !== '' || `${metodo.nombre} necesita el número de referencia`,
            maxLength: { value: 60, message: 'Máximo 60 caracteres' }
          })}
        />
      )}

      {esEfectivo && (
        <div className="campos-pago-gasto__caja">
          <Checkbox
            etiqueta="Sale de la caja"
            descripcion={cajaCerrada ? 'La caja está cerrada: se registra como pagado por fuera de la caja' : 'El efectivo sale del turno abierto'}
            disabled={cajaCerrada}
            error={errors.desdeCaja?.message}
            {...register('desdeCaja')}
          />
          {sale && caja.efectivo !== null && (
            <p className={falta ? 'campos-pago-gasto__aviso campos-pago-gasto__aviso--error' : 'campos-pago-gasto__aviso'} aria-live="polite">
              <Icon nombre={falta ? 'alert-triangle' : 'wallet'} tamano={16} />
              {falta
                ? `En la caja solo hay ${formatoMoneda(caja.efectivo)}`
                : `En la caja hay ${formatoMoneda(caja.efectivo)}; después quedan ${formatoMoneda(caja.efectivo - (Number(monto) || 0))}`}
            </p>
          )}
        </div>
      )}

      {!sale && (
        <Input
          etiqueta="Fecha de pago"
          type="date"
          max={hoy}
          error={errors.fechaPago?.message}
          {...register('fechaPago', { validate: (v) => !v || v <= hoy || 'La fecha no puede ser futura' })}
        />
      )}
    </div>
  );
}

export default CamposPagoGasto;
