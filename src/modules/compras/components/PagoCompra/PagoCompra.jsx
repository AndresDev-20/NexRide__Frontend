import { useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import { vencimientoSugerido } from '../../utils/calculosCompra';
import { formatearFechaLarga } from '../../../../utils/fechas';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import './PagoCompra.css';

/**
 * Cómo se paga la compra:
 * - Contado: con qué se pagó.
 * - Crédito: vencimiento (fecha + días de crédito del proveedor, se puede cambiar) y un
 *   abono inicial opcional, que no puede pasar del total.
 */
function PagoCompra({ control, register, errors, metodos, proveedor, total }) {
  const [tipo, fecha, abonoMetodoId] = useWatch({ control, name: ['tipo', 'fecha', 'abonoMetodoPagoId'] });
  const [cambiarVencimiento, setCambiarVencimiento] = useState(false);
  const opciones = metodos.map((m) => ({ valor: String(m.id), etiqueta: m.nombre }));
  const metodoAbono = metodos.find((m) => String(m.id) === String(abonoMetodoId));
  const vence = fecha ? vencimientoSugerido(fecha, proveedor?.diasCredito ?? 0) : null;

  return (
    <section className="pago-compra" aria-label="Pago">
      <Controller
        name="tipo"
        control={control}
        render={({ field }) => (
          <SegmentedControl
            etiqueta="Forma de pago"
            valor={field.value}
            onCambiar={field.onChange}
            opciones={[{ valor: 'contado', etiqueta: 'Contado' }, { valor: 'credito', etiqueta: 'Crédito' }]}
          />
        )}
      />

      {tipo === 'contado' ? (
        <Select
          etiqueta="Pagado con"
          requerido
          placeholder="Escoge el método"
          opciones={opciones}
          error={errors.metodoPagoId?.message}
          {...register('metodoPagoId', { validate: (v, valores) => valores.tipo !== 'contado' || Boolean(v) || 'Escoge con qué se pagó' })}
        />
      ) : (
        <>
          <div className="pago-compra__vence">
            {cambiarVencimiento ? (
              <Input
                etiqueta="Vence el"
                type="date"
                min={fecha}
                error={errors.fechaVencimiento?.message}
                {...register('fechaVencimiento', {
                  validate: (v, valores) => valores.tipo !== 'credito' || !v || v >= valores.fecha || 'No puede ser antes de la compra'
                })}
              />
            ) : (
              <p>
                Vence el <strong>{vence ? formatearFechaLarga(vence) : '—'}</strong>
                <small>{proveedor ? `${proveedor.diasCredito} días de crédito de ${proveedor.nombre}` : 'Escoge el proveedor'}</small>
              </p>
            )}
            {!cambiarVencimiento && (
              <button type="button" className="pago-compra__cambiar" onClick={() => setCambiarVencimiento(true)}>Cambiar</button>
            )}
          </div>

          <div className="pago-compra__abono">
            <Controller
              name="abonoValor"
              control={control}
              rules={{ validate: (v) => !v || v <= total || `No puede ser mayor al total (${formatoMoneda(total)})` }}
              render={({ field, fieldState }) => (
                <MoneyInput etiqueta="Abono inicial" ayuda="Opcional" error={fieldState.error?.message} {...field} />
              )}
            />
            <Select
              etiqueta="Abonado con"
              placeholder="Método"
              opciones={opciones}
              error={errors.abonoMetodoPagoId?.message}
              {...register('abonoMetodoPagoId', {
                validate: (v, valores) => valores.tipo !== 'credito' || !valores.abonoValor || Boolean(v) || 'Escoge el método del abono'
              })}
            />
            {metodoAbono?.requiereReferencia && (
              <Input
                etiqueta="Referencia"
                placeholder="Número de la transacción"
                className="pago-compra__ancho"
                error={errors.abonoReferencia?.message}
                {...register('abonoReferencia', {
                  validate: (v, valores) => !valores.abonoValor || v.trim() !== '' || `${metodoAbono.nombre} necesita la referencia`
                })}
              />
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default PagoCompra;
