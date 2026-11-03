import { Controller, useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import Textarea from '../../../../components/Textarea/Textarea';
import OptionCard from '../../../../components/OptionCard/OptionCard';
import Icon from '../../../../components/Icon/Icon';
import { ajustarStock } from '../../services/inventario.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './AjusteStockModal.css';

const MOTIVOS_RAPIDOS = {
  entrada: ['Conteo físico', 'Devolución de cliente', 'Mercancía encontrada'],
  salida: ['Conteo físico', 'Llegó dañado', 'Pérdida', 'Uso interno', 'Garantía']
};

/**
 * Ajuste manual de stock (entrada o salida) con motivo obligatorio.
 * Muestra antes de guardar cómo queda el stock y, en entradas con costo, el nuevo costo promedio.
 * `producto` debe traer id, nombre, stock y (si el rol puede verlo) costoPromedio.
 * El padre le cambia la `key` en cada apertura para que el formulario arranque limpio.
 */
function AjusteStockModal({ abierto, producto, onClose, onAjustado }) {
  const toast = useToast();
  const puedeVerCostos = producto?.costoPromedio !== undefined;
  const { register, handleSubmit, control, setValue, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { tipo: 'entrada', cantidad: '', costoUnitario: null, motivo: '' }
  });
  const [tipo, cantidadTexto, costoUnitario] = useWatch({ control, name: ['tipo', 'cantidad', 'costoUnitario'] });

  if (!producto) return null;

  const cantidad = Number.parseInt(cantidadTexto, 10) || 0;
  const stockNuevo = tipo === 'entrada' ? producto.stock + cantidad : producto.stock - cantidad;
  const insuficiente = tipo === 'salida' && cantidad > producto.stock;
  const costoNuevo = tipo === 'entrada' && puedeVerCostos && cantidad > 0 && costoUnitario !== null
    ? Math.round(((producto.stock * producto.costoPromedio + cantidad * costoUnitario) / (producto.stock + cantidad)) * 100) / 100
    : null;

  const guardar = async (valores) => {
    try {
      const resultado = await ajustarStock({
        productoId: producto.id,
        tipo: valores.tipo,
        cantidad: Number(valores.cantidad),
        costoUnitario: valores.tipo === 'entrada' ? valores.costoUnitario : null,
        motivo: valores.motivo
      });
      toast.exito(`${producto.nombre} queda con ${formatoNumero(resultado.stock)} en stock`, { titulo: 'Ajuste registrado' });
      onAjustado(resultado);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['cantidad', 'costoUnitario', 'motivo'])) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo="Ajustar stock"
      descripcion={producto.nombre}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="ajuste-form" cargando={isSubmitting} disabled={insuficiente}>Registrar ajuste</Button>
        </>
      )}
    >
      <form id="ajuste-form" className="ajuste-stock" onSubmit={handleSubmit(guardar)} noValidate>
        <div className="ajuste-stock__tipos" role="radiogroup" aria-label="Tipo de ajuste">
          <OptionCard value="entrada" titulo="Entrada" descripcion="Suma unidades" icono="plus" {...register('tipo')} />
          <OptionCard value="salida" titulo="Salida" descripcion="Resta unidades" icono="minus" {...register('tipo')} />
        </div>

        <Input
          etiqueta="Cantidad"
          type="number"
          min={1}
          requerido
          autoFocus
          sufijo={producto.unidad || 'und'}
          error={errors.cantidad?.message || (insuficiente ? `Solo hay ${formatoNumero(producto.stock)} en stock` : undefined)}
          {...register('cantidad', {
            required: 'Escribe la cantidad',
            min: { value: 1, message: 'Debe ser 1 o más' },
            validate: (v) => Number.isInteger(Number(v)) || 'Debe ser un número entero'
          })}
        />

        {tipo === 'entrada' && puedeVerCostos && (
          <Controller
            name="costoUnitario"
            control={control}
            render={({ field, fieldState }) => (
              <MoneyInput
                etiqueta="Costo unitario (opcional)"
                ayuda="Si lo escribes, se recalcula el costo promedio"
                error={fieldState.error?.message}
                {...field}
              />
            )}
          />
        )}

        <div className="ajuste-stock__motivo">
          <Textarea
            etiqueta="Motivo"
            requerido
            filas={2}
            placeholder="¿Por qué haces este ajuste?"
            error={errors.motivo?.message}
            {...register('motivo', {
              required: 'Escribe el motivo del ajuste',
              minLength: { value: 3, message: 'Mínimo 3 caracteres' },
              maxLength: { value: 255, message: 'Máximo 255 caracteres' }
            })}
          />
          <div className="ajuste-stock__chips">
            {MOTIVOS_RAPIDOS[tipo].map((motivo) => (
              <button key={motivo} type="button" className="ajuste-stock__chip" onClick={() => setValue('motivo', motivo, { shouldValidate: true })}>
                {motivo}
              </button>
            ))}
          </div>
        </div>

        <div className={cx('ajuste-stock__preview', insuficiente && 'ajuste-stock__preview--error')} aria-live="polite">
          <span>Stock</span>
          <strong className="tabular">{formatoNumero(producto.stock)}</strong>
          <Icon nombre="chevron-right" tamano={16} />
          <strong className={cx('tabular', 'ajuste-stock__nuevo', tipo === 'entrada' ? 'ajuste-stock__nuevo--sube' : 'ajuste-stock__nuevo--baja')}>
            {insuficiente ? '—' : formatoNumero(stockNuevo)}
          </strong>
          {costoNuevo !== null && (
            <span className="ajuste-stock__costo">
              Costo promedio {formatoMoneda(producto.costoPromedio)} → <strong>{formatoMoneda(costoNuevo)}</strong>
            </span>
          )}
        </div>
      </form>
    </Modal>
  );
}

export default AjusteStockModal;
