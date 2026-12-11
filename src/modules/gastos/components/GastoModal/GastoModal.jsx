import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import Textarea from '../../../../components/Textarea/Textarea';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import Switch from '../../../../components/Switch/Switch';
import Checkbox from '../../../../components/Checkbox/Checkbox';
import CamposPagoGasto from '../CamposPagoGasto/CamposPagoGasto';
import { crearGasto, actualizarGasto, listarCategoriasGasto } from '../../services/gastos.service';
import { useMetodosPago } from '../../../compras/hooks/useMetodosPago';
import { useEstadoCaja } from '../../hooks/useEstadoCaja';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { hoyBogota, sumarDias, finDeMes } from '../../../../utils/fechas';
import { datosPago, pagoInicial } from '../../utils/pago';
import './GastoModal.css';

const CAMPOS = ['categoriaId', 'descripcion', 'beneficiario', 'monto', 'fecha', 'fechaVencimiento', 'notas', 'metodoPagoId', 'referencia', 'fechaPago', 'desdeCaja'];

/**
 * Registrar o editar un gasto. Sin `gasto` es uno nuevo; con `gasto` se edita (solo si no se
 * ha pagado: eso lo controla quien abre el modal).
 * Nuevo: "Se repite cada mes" y "Ya está pagado" (despliega los campos del pago).
 * Atajos para el vencimiento: el mismo día, en 15 días o fin de mes (contados desde la fecha).
 * El padre le cambia la `key` en cada apertura. `onGuardado(gasto, mensaje)`.
 */
function GastoModal({ abierto, gasto, onClose, onGuardado }) {
  const toast = useToast();
  const editando = Boolean(gasto);
  const hoy = hoyBogota();
  const metodos = useMetodosPago();
  const caja = useEstadoCaja(abierto && !editando);
  const [categorias, setCategorias] = useState([]);

  useEffect(() => {
    if (!abierto) return undefined;
    let vigente = true;
    listarCategoriasGasto({ activa: 'true' }).then((lista) => vigente && setCategorias(lista)).catch(() => {});
    return () => {
      vigente = false;
    };
  }, [abierto]);

  const { register, control, handleSubmit, setValue, setError, getValues, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      categoriaId: gasto ? String(gasto.categoriaId) : '',
      descripcion: gasto?.descripcion ?? '',
      beneficiario: gasto?.beneficiario ?? '',
      monto: gasto?.monto ?? null,
      fecha: gasto?.fecha ?? hoy,
      fechaVencimiento: gasto?.fechaVencimiento ?? hoy,
      notas: gasto?.notas ?? '',
      recurrente: false,
      pagado: false,
      ...pagoInicial([], hoy)
    }
  });
  const [fecha, monto, pagado, recurrente] = useWatch({ control, name: ['fecha', 'monto', 'pagado', 'recurrente'] });

  // Cuando llegan los métodos, efectivo por defecto para el pago
  useEffect(() => {
    if (!getValues('metodoPagoId') && metodos.length) setValue('metodoPagoId', pagoInicial(metodos, hoy).metodoPagoId || String(metodos[0].id));
  }, [metodos, getValues, setValue, hoy]);

  // Si la categoría del gasto que se edita ya está inactiva, igual se muestra en la lista
  const opcionesCategoria = [
    ...categorias.map((c) => ({ valor: String(c.id), etiqueta: c.nombre })),
    ...(gasto && !categorias.some((c) => c.id === gasto.categoriaId) && gasto.categoria
      ? [{ valor: String(gasto.categoriaId), etiqueta: `${gasto.categoria.nombre} (inactiva)` }]
      : [])
  ];

  const fijarVencimiento = (valor) => setValue('fechaVencimiento', valor, { shouldValidate: true, shouldDirty: true });
  const base = fecha || hoy;

  const guardar = async (valores) => {
    const datos = {
      categoriaId: Number(valores.categoriaId),
      descripcion: valores.descripcion.trim(),
      beneficiario: valores.beneficiario.trim() || null,
      monto: valores.monto,
      fecha: valores.fecha,
      fechaVencimiento: valores.fechaVencimiento,
      notas: valores.notas.trim() || null
    };
    try {
      if (editando) {
        const { gasto: actualizado, mensaje } = await actualizarGasto(gasto.id, datos);
        onGuardado(actualizado, mensaje);
        return;
      }
      const pago = valores.pagado ? datosPago(valores, metodos, caja) : {};
      if (pago.desdeCaja && caja.efectivo !== null && valores.monto > caja.efectivo) {
        setError('desdeCaja', { message: 'No hay tanto efectivo en la caja' });
        return;
      }
      const { gasto: nuevo, mensaje } = await crearGasto({ ...datos, recurrente: valores.recurrente, pagado: valores.pagado, ...pago });
      onGuardado(nuevo, mensaje);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, CAMPOS)) toast.error(error.message, { titulo: 'No se guardó el gasto' });
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={editando ? 'Editar gasto' : 'Registrar gasto'}
      descripcion={editando ? gasto.descripcion : 'Arriendo, servicios, nómina, transporte…'}
      tamano="md"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="gasto-form" icono="check" cargando={isSubmitting}>
            {editando ? 'Guardar cambios' : pagado ? 'Registrar y pagar' : 'Registrar gasto'}
          </Button>
        </>
      )}
    >
      <form id="gasto-form" className="gasto-modal" onSubmit={handleSubmit(guardar)} noValidate>
        <div className="gasto-modal__fila">
          <Select
            etiqueta="Categoría"
            requerido
            placeholder="Escoge la categoría"
            opciones={opcionesCategoria}
            error={errors.categoriaId?.message}
            {...register('categoriaId', { required: 'Escoge la categoría' })}
          />
          <Controller
            name="monto"
            control={control}
            rules={{ validate: (v) => (v && v > 0) || 'Escribe el monto' }}
            render={({ field, fieldState }) => <MoneyInput etiqueta="Monto" requerido error={fieldState.error?.message} {...field} />}
          />
        </div>

        <Input
          etiqueta="Descripción"
          requerido
          placeholder="Ej.: Arriendo del local de noviembre"
          error={errors.descripcion?.message}
          {...register('descripcion', {
            validate: (v) => v.trim() !== '' || 'Escribe la descripción',
            maxLength: { value: 150, message: 'Máximo 150 caracteres' }
          })}
        />
        <Input
          etiqueta="A quién se le paga"
          placeholder="Opcional: arrendador, empresa de energía…"
          error={errors.beneficiario?.message}
          {...register('beneficiario', { maxLength: { value: 150, message: 'Máximo 150 caracteres' } })}
        />

        <div className="gasto-modal__fila">
          <Input
            etiqueta="Fecha del gasto"
            type="date"
            requerido
            error={errors.fecha?.message}
            {...register('fecha', { required: 'Escoge la fecha' })}
          />
          <Input
            etiqueta="Vence"
            type="date"
            requerido
            min={fecha || undefined}
            error={errors.fechaVencimiento?.message}
            {...register('fechaVencimiento', {
              required: 'Escoge el vencimiento',
              validate: (v) => !getValues('fecha') || v >= getValues('fecha') || 'No puede ser antes de la fecha del gasto'
            })}
          />
        </div>
        <div className="gasto-modal__atajos" role="group" aria-label="Atajos para el vencimiento">
          <Button variante="secondary" tamano="sm" onClick={() => fijarVencimiento(base)}>El mismo día</Button>
          <Button variante="secondary" tamano="sm" onClick={() => fijarVencimiento(sumarDias(base, 15))}>En 15 días</Button>
          <Button variante="secondary" tamano="sm" onClick={() => fijarVencimiento(finDeMes(base))}>Fin de mes</Button>
        </div>

        <Textarea etiqueta="Notas" filas={2} placeholder="Opcional" error={errors.notas?.message} {...register('notas', { maxLength: { value: 255, message: 'Máximo 255 caracteres' } })} />

        {!editando && (
          <>
            <Switch
              etiqueta="Se repite cada mes"
              descripcion={recurrente ? 'Cada mes se crea este gasto pendiente, con el mismo día de vencimiento' : 'Para arriendo, servicios, internet, nómina…'}
              {...register('recurrente')}
            />
            <Checkbox etiqueta="Ya está pagado" descripcion="Regístralo pagado de una vez" {...register('pagado')} />
            {pagado && (
              <div className="gasto-modal__pago">
                <CamposPagoGasto register={register} control={control} setValue={setValue} errors={errors} metodos={metodos} caja={caja} monto={monto} />
              </div>
            )}
          </>
        )}
      </form>
    </Modal>
  );
}

export default GastoModal;
