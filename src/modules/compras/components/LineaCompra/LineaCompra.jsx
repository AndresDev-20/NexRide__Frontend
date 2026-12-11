import { Controller, useWatch } from 'react-hook-form';
import Input from '../../../../components/Input/Input';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import Button from '../../../../components/Button/Button';
import Icon from '../../../../components/Icon/Icon';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import { calcularLinea, costoPromedioNuevo, margen, precioSugerido, presentacionDe, MARGEN_MINIMO } from '../../utils/calculosCompra';
import { etiquetaPresentacion } from '../../../inventario/utils/presentaciones';
import { formatoMoneda, formatoNumero, formatoPorcentaje } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './LineaCompra.css';

/**
 * Una línea de la compra: cantidad, costo, descuento e IVA, con la vista previa en vivo del
 * costo neto, el costo promedio que va a quedar y el precio de venta sugerido (mantiene el
 * margen actual). Se puede escribir un precio de venta nuevo.
 * `producto` trae stock, costoPromedio y precioVenta (el costo solo llega con permiso de costos).
 * Si el producto viene en caja, se escoge si llegó por caja o por unidad: por caja, la cantidad
 * y el costo son de la caja, y se muestra en cuántas unidades queda y a cuánto cada una.
 * `onCambiarPresentacion(presentacion)`: la página ajusta el costo de referencia.
 * `onEditar` (opcional): abre el formulario rápido para corregir el producto.
 */
function LineaCompra({ indice, producto, control, register, errores, onQuitar, onEditar, onUsarPrecio, onCambiarPresentacion }) {
  const linea = useWatch({ control, name: `lineas.${indice}` }) ?? {};
  const c = calcularLinea({ ...linea, producto });
  const caja = presentacionDe({ ...linea, producto });
  const cantidad = c.unidades;
  const conCostos = producto.costoPromedio !== undefined;
  const presentaciones = producto.presentaciones ?? [];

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
        <span className="linea-compra__botones">
          {onEditar && <Button variante="ghost" tamano="sm" icono="edit" soloIcono aria-label={`Editar ${producto.nombre}`} title="Editar producto" onClick={onEditar} />}
          <Button variante="ghost" tamano="sm" icono="trash" soloIcono aria-label={`Quitar ${producto.nombre}`} onClick={onQuitar} />
        </span>
      </header>

      {presentaciones.length > 0 && (
        <Controller
          name={`lineas.${indice}.presentacionId`}
          control={control}
          render={({ field }) => (
            <div className="linea-compra__como">
              <span>Llegó por</span>
              <SegmentedControl
                tamano="sm"
                etiqueta="Llegó por"
                opciones={[{ valor: '', etiqueta: 'Unidad' }, ...presentaciones.map((p) => ({ valor: String(p.id), etiqueta: etiquetaPresentacion(p) }))]}
                valor={field.value ?? ''}
                onCambiar={(valor) => {
                  field.onChange(valor);
                  onCambiarPresentacion(presentaciones.find((p) => String(p.id) === valor) ?? null);
                }}
              />
            </div>
          )}
        />
      )}

      <div className="linea-compra__campos">
        <Input
          etiqueta={caja ? `Cantidad de ${caja.nombre.toLowerCase()}s` : 'Cantidad'}
          type="number"
          inputMode="numeric"
          min={1}
          requerido
          sufijo={caja ? `x ${caja.unidades}` : (producto.unidad || 'und')}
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
            <MoneyInput etiqueta={caja ? `Costo de la ${caja.nombre.toLowerCase()}` : 'Costo unitario'} requerido error={fieldState.error?.message} {...field} />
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
        {caja && (
          <div>
            <dt>Entran</dt>
            <dd className="tabular"><b>{formatoNumero(c.unidades)}</b> unidades</dd>
          </div>
        )}
        <div>
          <dt>{caja ? 'Costo por unidad' : 'Costo neto'}</dt>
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
            Precio de venta{caja ? ' por unidad' : ''} <b className="tabular">{formatoMoneda(producto.precioVenta)}</b>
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
            <MoneyInput etiqueta={caja ? 'Precio por unidad nuevo' : 'Precio de venta nuevo'} ayuda={caja ? 'El de la caja se cambia en el producto. Vacío = no cambia' : 'Déjalo vacío para no cambiarlo'} tamano="sm" {...field} />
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
