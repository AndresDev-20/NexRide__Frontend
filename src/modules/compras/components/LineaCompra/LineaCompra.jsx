import { Controller, useWatch } from 'react-hook-form';
import Input from '../../../../components/Input/Input';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import Button from '../../../../components/Button/Button';
import Icon from '../../../../components/Icon/Icon';
import { calcularLinea, costoPromedioNuevo, margen, precioSugerido, MARGEN_MINIMO } from '../../utils/calculosCompra';
import { formatoMoneda, formatoNumero, formatoPorcentaje } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './LineaCompra.css';

/**
 * Una línea de la compra: cantidad, costo, descuento e IVA, con la vista previa en vivo del
 * costo neto, el costo promedio que va a quedar y el precio de venta sugerido (mantiene el
 * margen actual). Se puede escribir un precio de venta nuevo.
 * `producto` trae stock, costoPromedio y precioVenta (el costo solo llega con permiso de costos).
 */
function LineaCompra({ indice, producto, control, register, errores, onQuitar, onUsarPrecio }) {
  const linea = useWatch({ control, name: `lineas.${indice}` }) ?? {};
  const c = calcularLinea(linea);
  const cantidad = Number(linea.cantidad) || 0;
  const conCostos = producto.costoPromedio !== undefined;

  const promedioNuevo = conCostos ? costoPromedioNuevo(producto, cantidad, c.costoNeto) : null;
  const sugerido = conCostos && c.costoNeto > 0 ? precioSugerido(producto.precioVenta, producto.costoPromedio, promedioNuevo) : null;
  const precioFinal = linea.precioVentaNuevo ?? producto.precioVenta;
  const margenFinal = conCostos && promedioNuevo > 0 ? margen(precioFinal, promedioNuevo) : null;
  const margenBajo = margenFinal !== null && margenFinal < MARGEN_MINIMO;
  const e = errores ?? {};

  return (
    <article className="linea-compra">
      <header className="linea-compra__cabecera">
        <span className="linea-compra__producto">
          <strong>{producto.nombre}</strong>
          <small>Ref. {producto.referencia} · Stock {formatoNumero(producto.stock)} → <b>{formatoNumero(producto.stock + cantidad)}</b></small>
        </span>
        <Button variante="ghost" tamano="sm" icono="trash" soloIcono aria-label={`Quitar ${producto.nombre}`} onClick={onQuitar} />
      </header>

      <div className="linea-compra__campos">
        <Input
          etiqueta="Cantidad"
          type="number"
          inputMode="numeric"
          min={1}
          requerido
          sufijo={producto.unidad || 'und'}
          error={e.cantidad?.message}
          {...register(`lineas.${indice}.cantidad`, {
            required: 'Escribe la cantidad',
            min: { value: 1, message: 'Mínimo 1' },
            validate: (v) => Number.isInteger(Number(v)) || 'Debe ser entero'
          })}
        />
        <Controller
          name={`lineas.${indice}.costoUnitario`}
          control={control}
          rules={{ validate: (v) => (v !== null && v !== undefined) || 'Escribe el costo' }}
          render={({ field, fieldState }) => (
            <MoneyInput etiqueta="Costo unitario" requerido error={fieldState.error?.message} {...field} />
          )}
        />
        <Controller
          name={`lineas.${indice}.descuento`}
          control={control}
          rules={{ validate: (v) => !v || v <= c.bruto || 'Supera el valor de la línea' }}
          render={({ field, fieldState }) => (
            <MoneyInput etiqueta="Descuento" ayuda="Total de la línea" error={fieldState.error?.message} {...field} />
          )}
        />
        <Input
          etiqueta="IVA"
          type="number"
          inputMode="decimal"
          min={0}
          max={100}
          step="0.01"
          sufijo="%"
          error={e.ivaPorcentaje?.message}
          {...register(`lineas.${indice}.ivaPorcentaje`, {
            min: { value: 0, message: 'Mínimo 0' },
            max: { value: 100, message: 'Máximo 100' }
          })}
        />
      </div>

      <dl className="linea-compra__calculos">
        <div>
          <dt>Costo neto</dt>
          <dd className="tabular">{formatoMoneda(c.costoNeto)}</dd>
        </div>
        {conCostos && (
          <div>
            <dt>Costo promedio</dt>
            <dd className="tabular">
              {formatoMoneda(producto.costoPromedio)} <Icon nombre="chevron-right" tamano={14} /> <b>{formatoMoneda(promedioNuevo)}</b>
            </dd>
          </div>
        )}
        <div>
          <dt>Total línea</dt>
          <dd className="tabular linea-compra__total">{formatoMoneda(c.total)}</dd>
        </div>
      </dl>

      <div className={cx('linea-compra__precio', margenBajo && 'linea-compra__precio--alerta')}>
        <div className="linea-compra__precio-info">
          <span>
            Precio de venta <b className="tabular">{formatoMoneda(producto.precioVenta)}</b>
            {margenFinal !== null && <> · margen con el costo nuevo <b className="tabular">{formatoPorcentaje(margenFinal)}</b></>}
          </span>
          {/* Solo se sugiere subir el precio, y si la diferencia pasa del 1 % (no por redondeos) */}
          {sugerido !== null && sugerido > producto.precioVenta * 1.01 && (
            <button type="button" className="linea-compra__sugerido" onClick={() => onUsarPrecio(sugerido)}>
              Sugerido {formatoMoneda(sugerido)} · Usar
            </button>
          )}
        </div>
        <Controller
          name={`lineas.${indice}.precioVentaNuevo`}
          control={control}
          render={({ field }) => (
            <MoneyInput etiqueta="Precio de venta nuevo" ayuda="Déjalo vacío para no cambiarlo" tamano="sm" {...field} />
          )}
        />
        {margenBajo && (
          <p className="linea-compra__alerta" role="alert">
            <Icon nombre="alert-triangle" tamano={16} /> Con este costo el margen queda en {formatoPorcentaje(margenFinal)}. Revisa el precio de venta.
          </p>
        )}
      </div>
    </article>
  );
}

export default LineaCompra;
