import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Textarea from '../../../../components/Textarea/Textarea';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import Switch from '../../../../components/Switch/Switch';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import Icon from '../../../../components/Icon/Icon';
import { agregarDeuda } from '../../services/cartera.service';
import { obtenerEstadoCaja } from '../../../caja/services/caja.service';
import { usePermiso } from '../../../../hooks/usePermiso';
import { useToast } from '../../../../hooks/useToast';
import { PERMISOS } from '../../../../utils/permisos';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFechaLarga, hoyBogota, sumarDias } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import './AgregarDeudaModal.css';

const PLAZOS = [
  { valor: '15', etiqueta: '15 días' },
  { valor: '30', etiqueta: '30 días' },
  { valor: '60', etiqueta: '60 días' },
  { valor: 'fecha', etiqueta: 'Otra fecha', icono: 'clock' }
];

const CONCEPTOS = ['Préstamo en efectivo', 'Repuesto fiado', 'Servicio o mano de obra'];

/**
 * Agregar una deuda manual a un cliente: un préstamo u otro cobro que no viene de una venta.
 * Dos pasos: el formulario y un resumen para confirmar (es plata que el cliente queda debiendo).
 * Si el dinero sale de la caja, muestra cuánto efectivo hay y el backend registra el egreso.
 * El padre le cambia la `key` en cada apertura.
 */
function AgregarDeudaModal({ abierto, cliente, onClose, onAgregada }) {
  const toast = useToast();
  const puedeVerCaja = usePermiso(PERMISOS.CAJA_VER);
  const hoy = hoyBogota();
  const [paso, setPaso] = useState('formulario');
  // { abierta, efectivo, nombre } o null mientras se consulta (o sin permiso de caja)
  const [caja, setCaja] = useState(null);

  useEffect(() => {
    if (!abierto || !puedeVerCaja) return undefined;
    let vigente = true;
    obtenerEstadoCaja()
      .then((e) => vigente && setCaja({ abierta: Boolean(e.turno), efectivo: e.turno?.montoEsperado ?? 0, nombre: e.caja?.nombre ?? 'la caja' }))
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [abierto, puedeVerCaja]);

  const { register, control, handleSubmit, setValue, setError, trigger, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { monto: null, concepto: '', plazo: '30', fechaVencimiento: sumarDias(hoy, 30), salioDeCaja: false, observaciones: '' }
  });
  const [monto, concepto, plazo, fechaVencimiento, salioDeCaja] = useWatch({ control, name: ['monto', 'concepto', 'plazo', 'fechaVencimiento', 'salioDeCaja'] });
  const vence = plazo === 'fecha' ? fechaVencimiento : sumarDias(hoy, Number(plazo));
  const faltaEfectivo = salioDeCaja && caja?.abierta && monto > caja.efectivo;

  if (!cliente) return null;

  const revisar = async () => {
    if (await trigger()) setPaso('confirmar');
  };

  const guardar = async (valores) => {
    try {
      const { cuenta, mensaje } = await agregarDeuda(cliente.id, {
        monto: valores.monto,
        concepto: valores.concepto.trim(),
        ...(valores.plazo === 'fecha' ? { fechaVencimiento: valores.fechaVencimiento } : { plazoDias: Number(valores.plazo) }),
        salioDeCaja: valores.salioDeCaja,
        observaciones: valores.observaciones.trim() || null
      });
      onAgregada(cuenta, mensaje);
    } catch (error) {
      setPaso('formulario');
      if (!aplicarErroresApi(error, setError, ['monto', 'concepto', 'fechaVencimiento', 'observaciones'])) {
        toast.error(error.message, { titulo: 'No se agregó la deuda' });
      }
    }
  };

  const pie = paso === 'formulario'
    ? (
      <>
        <Button variante="secondary" onClick={onClose}>Cancelar</Button>
        <Button icono="chevron-right" onClick={revisar} disabled={faltaEfectivo || (salioDeCaja && caja?.abierta === false)}>Revisar</Button>
      </>
    )
    : (
      <>
        <Button variante="secondary" icono="arrow-left" onClick={() => setPaso('formulario')} disabled={isSubmitting}>Volver</Button>
        <Button type="submit" form="deuda-form" icono="check" cargando={isSubmitting}>Sí, agregar deuda</Button>
      </>
    );

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={paso === 'formulario' ? 'Agregar deuda' : 'Confirma la deuda'}
      descripcion={`${cliente.nombre} · préstamo u otro cobro que no viene de una venta`}
      tamano="sm"
      pie={pie}
    >
      <form id="deuda-form" className="agregar-deuda" onSubmit={handleSubmit(guardar)} noValidate>
        {/* El formulario se queda montado (oculto) en la confirmación para no perder lo escrito */}
        <div className={cx('agregar-deuda__paso', paso !== 'formulario' && 'agregar-deuda__paso--oculto')} aria-hidden={paso !== 'formulario'}>
          <Controller
            name="monto"
            control={control}
            rules={{ validate: (v) => (v > 0) || 'Escribe cuánto queda debiendo' }}
            render={({ field, fieldState }) => (
              <MoneyInput etiqueta="Monto" requerido tamano="lg" autoFocus error={fieldState.error?.message} {...field} />
            )}
          />

          <div className="agregar-deuda__campo">
            <Input
              etiqueta="Concepto"
              requerido
              placeholder="¿Por qué nos debe?"
              error={errors.concepto?.message}
              {...register('concepto', {
                validate: (v) => v.trim().length >= 3 || 'Escribe el concepto (mínimo 3 letras)',
                maxLength: { value: 200, message: 'Máximo 200 caracteres' }
              })}
            />
            <div className="agregar-deuda__sugerencias">
              {CONCEPTOS.map((c) => (
                <button key={c} type="button" className={cx('agregar-deuda__sugerencia', concepto === c && 'agregar-deuda__sugerencia--activa')} onClick={() => setValue('concepto', c, { shouldValidate: true })}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="agregar-deuda__campo">
            <Controller
              name="plazo"
              control={control}
              render={({ field }) => <SegmentedControl etiqueta="Plazo para pagar" tamano="sm" opciones={PLAZOS} valor={field.value} onCambiar={field.onChange} />}
            />
            {plazo === 'fecha' ? (
              <Input
                type="date"
                etiqueta="Fecha de vencimiento"
                min={hoy}
                error={errors.fechaVencimiento?.message}
                {...register('fechaVencimiento', { validate: (v) => (plazo !== 'fecha' || (v && v >= hoy)) || 'Escoge una fecha de hoy en adelante' })}
              />
            ) : (
              <p className="agregar-deuda__vence"><Icon nombre="clock" tamano={14} /> Vence el {formatearFechaLarga(vence)}</p>
            )}
          </div>

          <div className={cx('agregar-deuda__caja', salioDeCaja && 'agregar-deuda__caja--activa')}>
            <Controller
              name="salioDeCaja"
              control={control}
              render={({ field }) => (
                <Switch
                  etiqueta="El dinero salió de la caja"
                  descripcion="Préstamo en efectivo: se registra como salida de la caja abierta para que el cierre cuadre"
                  checked={field.value}
                  onChange={(e) => field.onChange(e.target.checked)}
                />
              )}
            />
            {salioDeCaja && caja?.abierta === false && (
              <p className="agregar-deuda__aviso agregar-deuda__aviso--error"><Icon nombre="lock" tamano={16} /> La caja está cerrada. Ábrela primero o apaga esta opción.</p>
            )}
            {salioDeCaja && caja?.abierta && (
              <p className={cx('agregar-deuda__aviso', faltaEfectivo && 'agregar-deuda__aviso--error')}>
                <Icon nombre="wallet" tamano={16} />
                {faltaEfectivo
                  ? `En ${caja.nombre} solo hay ${formatoMoneda(caja.efectivo)} en efectivo.`
                  : `Sale de ${caja.nombre}. Hay ${formatoMoneda(caja.efectivo)} en efectivo.`}
              </p>
            )}
          </div>

          <Textarea etiqueta="Observaciones" placeholder="Opcional: acuerdos, quién autorizó…" filas={2} error={errors.observaciones?.message} {...register('observaciones', { maxLength: { value: 500, message: 'Máximo 500 caracteres' } })} />
        </div>

        {paso === 'confirmar' && (
          <div className="agregar-deuda__resumen">
            <span className="agregar-deuda__resumen-icono"><Icon nombre="wallet" tamano={26} /></span>
            <p className="agregar-deuda__resumen-texto">{cliente.nombre} quedará debiendo</p>
            <strong className="agregar-deuda__resumen-monto tabular">{formatoMoneda(monto)}</strong>
            <dl className="agregar-deuda__resumen-datos">
              <div><dt>Concepto</dt><dd>{concepto}</dd></div>
              <div><dt>Vence</dt><dd>{formatearFechaLarga(vence)}</dd></div>
              <div><dt>Caja</dt><dd>{salioDeCaja ? `Sale de ${caja?.nombre ?? 'la caja abierta'}` : 'No toca la caja'}</dd></div>
            </dl>
          </div>
        )}
      </form>
    </Modal>
  );
}

export default AgregarDeudaModal;
