import { Controller, useFieldArray, useWatch } from 'react-hook-form';
import Input from '../../../../components/Input/Input';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import Button from '../../../../components/Button/Button';
import Icon from '../../../../components/Icon/Icon';
import { formatoMoneda, formatoPorcentaje } from '../../../../utils/formatoMoneda';
import { margenDe, PRESENTACION_VACIA } from '../../utils/presentaciones';
import { cx } from '../../../../utils/clases';
import './PresentacionesEditor.css';

const MAXIMO = 5;

// Margen de una presentación: su precio contra el costo de las unidades que trae
function MargenPresentacion({ control, indice, costoUnidad }) {
  const [unidades, precio] = useWatch({ control, name: [`presentaciones.${indice}.unidades`, `presentaciones.${indice}.precioVenta`] });
  const costo = costoUnidad > 0 && Number(unidades) >= 2 ? costoUnidad * Number(unidades) : null;
  const margen = margenDe(precio, costo);
  if (margen === null) return <p className="presentaciones-editor__margen">Escribe las unidades y el precio para ver el margen</p>;
  const pierde = precio < costo;
  return (
    <p className={cx('presentaciones-editor__margen', pierde && 'presentaciones-editor__margen--pierde')} aria-live="polite">
      {pierde && <Icon nombre="alert-triangle" tamano={14} />}
      Cuesta <strong className="tabular">{formatoMoneda(costo)}</strong> · margen <strong className="tabular">{formatoPorcentaje(margen)}</strong>
      {' '}· ganancia <strong className="tabular">{formatoMoneda(precio - costo)}</strong>
    </p>
  );
}

/**
 * Cajas o paquetes en que viene y se vende el producto (useFieldArray sobre `presentaciones`).
 * Cada una: nombre, cuántas unidades trae, precio de venta completa y código de barras opcional.
 * `costoUnidad`: para mostrar el margen de cada una (null si no se conoce o no se puede ver).
 */
function PresentacionesEditor({ control, register, errors, costoUnidad }) {
  const { fields, append, remove } = useFieldArray({ control, name: 'presentaciones' });

  return (
    <div className="presentaciones-editor">
      <ul className="presentaciones-editor__lista">
        {fields.map((campo, indice) => {
          const error = errors?.presentaciones?.[indice];
          return (
            <li key={campo.id} className="presentaciones-editor__fila cascade-item">
              <Input
                etiqueta="Viene en"
                placeholder="Caja, paquete, bolsa…"
                className="presentaciones-editor__nombre"
                error={error?.nombre?.message}
                {...register(`presentaciones.${indice}.nombre`, { required: 'Escribe el nombre', maxLength: { value: 40, message: 'Máximo 40 caracteres' } })}
              />
              <Input
                etiqueta="Unidades que trae"
                type="number"
                min={2}
                placeholder="20"
                error={error?.unidades?.message}
                {...register(`presentaciones.${indice}.unidades`, {
                  required: 'Cuántas trae',
                  validate: (v) => (Number.isInteger(Number(v)) && Number(v) >= 2) || 'Debe traer 2 o más'
                })}
              />
              <Controller
                name={`presentaciones.${indice}.precioVenta`}
                control={control}
                rules={{ validate: (v) => (v !== null && v >= 0) || 'Escribe el precio' }}
                render={({ field, fieldState }) => (
                  <MoneyInput etiqueta="Precio de venta completa" requerido error={fieldState.error?.message} {...field} />
                )}
              />
              <Input
                etiqueta="Código de la caja"
                icono="barcode"
                placeholder="Opcional"
                className="presentaciones-editor__codigo"
                error={error?.codigoBarras?.message}
                {...register(`presentaciones.${indice}.codigoBarras`, { pattern: { value: /^$|^[A-Za-z0-9-]{4,30}$/, message: 'De 4 a 30 letras, números o guion' } })}
              />
              <Button
                variante="ghost"
                tamano="sm"
                icono="trash"
                soloIcono
                aria-label="Quitar esta presentación"
                className="presentaciones-editor__quitar"
                onClick={() => remove(indice)}
                disabled={fields.length === 1}
              />
              <div className="presentaciones-editor__pie">
                <MargenPresentacion control={control} indice={indice} costoUnidad={costoUnidad} />
              </div>
            </li>
          );
        })}
      </ul>
      {fields.length < MAXIMO && (
        <Button variante="secondary" tamano="sm" icono="plus" className="presentaciones-editor__agregar" onClick={() => append({ ...PRESENTACION_VACIA, nombre: 'Paquete' })}>
          Agregar otra presentación
        </Button>
      )}
    </div>
  );
}

export default PresentacionesEditor;
