import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import Icon from '../../../../components/Icon/Icon';
import { registrarAbono, listarCuentasCobrar } from '../../services/cartera.service';
import { obtenerEstadoCaja } from '../../../caja/services/caja.service';
import { useMetodosPago } from '../../../compras/hooks/useMetodosPago';
import { usePermiso } from '../../../../hooks/usePermiso';
import { useToast } from '../../../../hooks/useToast';
import { PERMISOS } from '../../../../utils/permisos';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFecha } from '../../../../utils/fechas';
import { repartirAbono } from '../../utils/reparto';
import './AbonoModal.css';
import { esDeudaManual, nombreCuenta, origenCuenta } from '../../utils/origenCuenta';

/**
 * Registrar un abono de un cliente.
 * `destino`:
 *   { cuenta }   → abono a esa cuenta (debe traer id, saldo, cliente y venta).
 *   { cliente }  → abono general ({ id, nombre }): se reparte entre sus cuentas abiertas,
 *                  primero la que vence antes. Muestra la vista previa del reparto.
 * Si la caja está cerrada no deja escoger efectivo (el backend también lo exige).
 * El padre le cambia la `key` en cada apertura.
 */
function AbonoModal({ abierto, destino, onClose, onAbonado }) {
  const toast = useToast();
  const metodos = useMetodosPago();
  const puedeVerCaja = usePermiso(PERMISOS.CAJA_VER);
  const cuenta = destino?.cuenta ?? null;
  const cliente = cuenta?.cliente ?? destino?.cliente ?? null;
  const esGeneral = !cuenta;

  // Abono general: las cuentas abiertas del cliente para el reparto
  const [cuentas, setCuentas] = useState({ cargando: esGeneral, lista: cuenta ? [cuenta] : [] });
  // null = no se sabe (sin permiso de caja): se deja escoger efectivo y el backend decide
  const [cajaAbierta, setCajaAbierta] = useState(null);

  useEffect(() => {
    if (!abierto || !esGeneral || !cliente) return undefined;
    let vigente = true;
    listarCuentasCobrar({ clienteId: cliente.id, estado: 'abiertas', limit: 100 })
      .then(({ datos }) => vigente && setCuentas({ cargando: false, lista: datos }))
      .catch((error) => {
        if (!vigente) return;
        setCuentas({ cargando: false, lista: [] });
        toast.error(error.message);
      });
    return () => {
      vigente = false;
    };
  }, [abierto, esGeneral, cliente, toast]);

  useEffect(() => {
    if (!abierto || !puedeVerCaja) return undefined;
    let vigente = true;
    obtenerEstadoCaja()
      .then((e) => vigente && setCajaAbierta(Boolean(e.turno)))
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [abierto, puedeVerCaja]);

  const { register, control, handleSubmit, setValue, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { valor: null, metodoPagoId: '', referencia: '', notas: '' }
  });
  const [valor, metodoPagoId] = useWatch({ control, name: ['valor', 'metodoPagoId'] });

  const disponibles = metodos.filter((m) => !m.afectaCaja || cajaAbierta !== false);
  const metodo = metodos.find((m) => String(m.id) === String(metodoPagoId));
  const efectivo = metodos.find((m) => m.afectaCaja);

  // Método por defecto: efectivo si la caja está abierta (o no se sabe); si no, el primero que haya.
  // Si la caja resulta cerrada con efectivo escogido, se cambia
  useEffect(() => {
    if (!disponibles.length || disponibles.some((m) => String(m.id) === String(metodoPagoId))) return;
    const porDefecto = disponibles.find((m) => m.afectaCaja) ?? disponibles[0];
    setValue('metodoPagoId', String(porDefecto.id));
  }, [disponibles, metodoPagoId, setValue]);

  if (!destino || !cliente) return null;

  const deuda = cuentas.lista.reduce((suma, c) => suma + c.saldo, 0);
  const reparto = esGeneral ? repartirAbono(cuentas.lista, valor) : [];
  const quedaDebiendo = Math.max(0, deuda - (Number(valor) || 0));

  const guardar = async (valores) => {
    try {
      const { recibo, mensaje } = await registrarAbono(cuenta ? { cuentaId: cuenta.id } : { clienteId: cliente.id }, {
        valor: valores.valor,
        metodoPagoId: Number(valores.metodoPagoId),
        referencia: valores.referencia.trim() || null,
        notas: valores.notas.trim() || null
      });
      onAbonado(recibo, mensaje);
    } catch (error) {
      if (!aplicarErroresApi(error, setError, ['valor', 'metodoPagoId', 'referencia', 'notas'])) toast.error(error.message, { titulo: 'No se registró el abono' });
    }
  };

  const fijarValor = (v) => setValue('valor', Math.round(v), { shouldValidate: true });

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo={esGeneral ? 'Registrar abono' : `Abonar a esta ${esDeudaManual(cuenta) ? 'deuda' : 'venta'}`}
      descripcion={esGeneral ? `${cliente.nombre} · se reparte desde la venta que vence primero` : `${cliente.nombre} · ${nombreCuenta(cuenta)}`}
      tamano="sm"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="abono-form" icono="check" cargando={isSubmitting} disabled={cuentas.cargando || deuda <= 0}>Registrar abono</Button>
        </>
      )}
    >
      <form id="abono-form" className="abono-modal" onSubmit={handleSubmit(guardar)} noValidate>
        <div className="abono-modal__deuda">
          <span>{esGeneral ? `Debe en ${cuentas.lista.length} venta(s)` : 'Saldo de la venta'}</span>
          {cuentas.cargando ? <Skeleton ancho="8rem" alto="2rem" /> : <strong className="tabular">{formatoMoneda(deuda)}</strong>}
        </div>

        {!cuentas.cargando && deuda <= 0 ? (
          <p className="abono-modal__aviso abono-modal__aviso--ok"><Icon nombre="check-circle" tamano={16} /> Este cliente no tiene saldo pendiente.</p>
        ) : (
          <>
            <Controller
              name="valor"
              control={control}
              rules={{
                validate: (v) => {
                  if (!v || v <= 0) return 'Escribe el valor del abono';
                  if (v > deuda) return `No puede ser mayor a lo que debe (${formatoMoneda(deuda)})`;
                  return true;
                }
              }}
              render={({ field, fieldState }) => (
                <MoneyInput etiqueta="Valor del abono" requerido tamano="lg" autoFocus error={fieldState.error?.message} {...field} />
              )}
            />
            <div className="abono-modal__rapidos">
              <Button variante="secondary" tamano="sm" onClick={() => fijarValor(deuda)} disabled={cuentas.cargando}>Todo ({formatoMoneda(deuda)})</Button>
              <Button variante="secondary" tamano="sm" onClick={() => fijarValor(deuda / 2)} disabled={cuentas.cargando}>La mitad</Button>
            </div>

            <Select
              etiqueta="Medio de pago"
              requerido
              placeholder="Escoge el medio"
              opciones={disponibles.map((m) => ({ valor: String(m.id), etiqueta: m.nombre }))}
              error={errors.metodoPagoId?.message}
              {...register('metodoPagoId', { required: 'Escoge el medio de pago' })}
            />
            {cajaAbierta === false && efectivo && (
              <p className="abono-modal__aviso"><Icon nombre="lock" tamano={16} /> La caja está cerrada: no se puede recibir efectivo.</p>
            )}
            {metodo?.afectaCaja && cajaAbierta && (
              <p className="abono-modal__aviso abono-modal__aviso--info"><Icon nombre="wallet" tamano={16} /> El efectivo entra a la caja abierta.</p>
            )}

            {metodo?.requiereReferencia && (
              <Input
                etiqueta="Referencia"
                requerido
                placeholder="Número de la transacción"
                error={errors.referencia?.message}
                {...register('referencia', {
                  validate: (v) => !metodo?.requiereReferencia || v.trim() !== '' || `${metodo.nombre} necesita el número de referencia`,
                  maxLength: { value: 60, message: 'Máximo 60 caracteres' }
                })}
              />
            )}
            <Input etiqueta="Notas" placeholder="Opcional" error={errors.notas?.message} {...register('notas', { maxLength: { value: 255, message: 'Máximo 255 caracteres' } })} />

            {esGeneral && reparto.length > 0 && (
              <div className="abono-modal__reparto">
                <span className="abono-modal__reparto-titulo">Así se reparte</span>
                <ul>
                  {reparto.map(({ cuenta: c, abono, saldoDespues }) => (
                    <li key={c.id} className="abono-modal__reparto-fila">
                      <span>
                        <strong>{origenCuenta(c).numero}</strong>
                        <small>Vence {formatearFecha(c.fechaVencimiento)}{c.vencida ? ' · vencida' : ''}</small>
                      </span>
                      <span className="abono-modal__reparto-valores">
                        <strong className="tabular">{formatoMoneda(abono)}</strong>
                        <small className="tabular">{saldoDespues === 0 ? 'Queda pagada' : `Queda ${formatoMoneda(saldoDespues)}`}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="abono-modal__despues" aria-live="polite">
              {esGeneral ? 'Después de este abono queda debiendo ' : 'Después de este abono la venta queda con '}
              <strong className="tabular">{formatoMoneda(quedaDebiendo)}</strong>
              {quedaDebiendo === 0 && Number(valor) > 0 && (
                <span className="abono-modal__paz"> · {esGeneral ? '¡queda a paz y salvo!' : 'la venta queda pagada'}</span>
              )}
            </p>
          </>
        )}
      </form>
    </Modal>
  );
}

export default AbonoModal;
