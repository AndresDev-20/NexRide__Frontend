import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import Icon from '../../../../components/Icon/Icon';
import { billetesRapidos, sumarDias } from '../../utils/calculosVenta';
import { PLAZOS_CREDITO } from '../../services/ventas.service';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFechaLarga, hoyBogota } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import './CobroModal.css';

/**
 * Cobro de la venta:
 * - Contado: uno o varios pagos (pago mixto). En efectivo hay billetes rápidos y se calcula el
 *   cambio; solo el efectivo da cambio. Sin caja abierta no se ofrece efectivo.
 * - Crédito (con permiso): exige cliente registrado, plazo (8, 15, 30 días u otro) con su
 *   vencimiento y un abono inicial opcional.
 * `onCobrar({ tipo, pagos, plazoDias })` devuelve una promesa; si falla, el modal sigue abierto.
 * `tipoInicial`: al volver de escoger el cliente para un crédito, abre directo en crédito.
 * El padre le cambia la `key` en cada apertura.
 */
function CobroModal({ abierto, tipoInicial = 'contado', total, cliente, metodos, cajaAbierta, puedeCredito, onEscogerCliente, onClose, onCobrar }) {
  const efectivo = metodos.find((m) => m.afectaCaja);
  const otros = metodos.filter((m) => !m.afectaCaja);
  const primerMetodo = cajaAbierta && efectivo ? efectivo : otros[0];

  const { control, register, handleSubmit, setValue, formState: { isSubmitting } } = useForm({
    defaultValues: {
      tipo: tipoInicial,
      pagos: tipoInicial === 'contado' && primerMetodo ? [{ metodoPagoId: String(primerMetodo.id), valor: null, referencia: '' }] : [],
      plazoDias: '30'
    }
  });
  const { fields, append, remove, replace } = useFieldArray({ control, name: 'pagos' });
  const [tipo, pagos, plazoTexto] = useWatch({ control, name: ['tipo', 'pagos', 'plazoDias'] });

  const metodoDe = (id) => metodos.find((m) => String(m.id) === String(id));
  const esEfectivo = (pago) => Boolean(metodoDe(pago?.metodoPagoId)?.afectaCaja);
  const pagado = (pagos ?? []).reduce((suma, p) => suma + (Number(p.valor) || 0), 0);
  const noEfectivo = (pagos ?? []).filter((p) => !esEfectivo(p)).reduce((suma, p) => suma + (Number(p.valor) || 0), 0);
  const esCredito = tipo === 'credito';
  const falta = Math.max(0, total - pagado);
  const cambio = !esCredito ? Math.max(0, pagado - total) : 0;
  const plazo = Number.parseInt(plazoTexto, 10) || 0;

  // Por qué no se puede cobrar todavía (o null si todo está bien)
  const problema = (() => {
    if (esCredito) {
      if (!cliente) return 'Para vender a crédito escoge el cliente';
      if (plazo < 1 || plazo > 365) return 'El plazo debe ser de 1 a 365 días';
      if (pagado > total) return 'El abono no puede pasar del total';
    } else {
      if (falta > 0) return `Faltan ${formatoMoneda(falta)}`;
      if (noEfectivo > total) return 'Solo el efectivo da cambio: los otros pagos deben ser exactos';
    }
    const sinReferencia = (pagos ?? []).find((p) => Number(p.valor) > 0 && metodoDe(p.metodoPagoId)?.requiereReferencia && !p.referencia?.trim());
    if (sinReferencia) return `${metodoDe(sinReferencia.metodoPagoId).nombre} necesita la referencia`;
    return null;
  })();

  const cambiarTipo = (nuevo) => {
    setValue('tipo', nuevo);
    // En crédito los pagos son el abono inicial: arranca sin abono
    if (nuevo === 'credito') replace([]);
    else if (primerMetodo) replace([{ metodoPagoId: String(primerMetodo.id), valor: null, referencia: '' }]);
  };

  // Otro medio: el siguiente que no se esté usando, con lo que falta
  const agregarPago = () => {
    const usados = new Set((pagos ?? []).map((p) => String(p.metodoPagoId)));
    const siguiente = [...otros, ...(cajaAbierta && efectivo ? [efectivo] : [])].find((m) => !usados.has(String(m.id))) ?? otros[0];
    append({ metodoPagoId: String(siguiente.id), valor: esCredito ? null : falta || null, referencia: '' });
  };

  const cobrar = handleSubmit(async (valores) => {
    if (problema) return;
    await onCobrar({
      tipo: valores.tipo,
      plazoDias: valores.tipo === 'credito' ? plazo : undefined,
      pagos: valores.pagos
        .filter((p) => Number(p.valor) > 0)
        .map((p) => ({ metodoPagoId: Number(p.metodoPagoId), valor: Number(p.valor), referencia: p.referencia?.trim() || null }))
    });
  });

  const opcionesMetodo = metodos
    .filter((m) => !m.afectaCaja || cajaAbierta)
    .map((m) => ({ valor: String(m.id), etiqueta: m.nombre }));

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      titulo="Cobrar"
      tamano="md"
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Volver</Button>
          <Button tamano="lg" icono="check" onClick={cobrar} cargando={isSubmitting} disabled={Boolean(problema)} className="cobro__confirmar">
            {esCredito ? 'Registrar a crédito' : 'Registrar venta'}
          </Button>
        </>
      )}
    >
      <form className="cobro" onSubmit={cobrar} noValidate>
        <div className="cobro__total">
          <span>Total a cobrar</span>
          <strong className="tabular">{formatoMoneda(total)}</strong>
        </div>

        {puedeCredito && (
          <SegmentedControl
            etiqueta="Forma de pago"
            valor={tipo}
            onCambiar={cambiarTipo}
            opciones={[{ valor: 'contado', etiqueta: 'Contado' }, { valor: 'credito', etiqueta: 'Crédito' }]}
          />
        )}

        {!cajaAbierta && efectivo && (
          <p className="cobro__aviso"><Icon nombre="lock" tamano={16} /> La caja está cerrada: no se puede recibir efectivo.</p>
        )}

        {esCredito && (
          <section className="cobro__credito" aria-label="Crédito">
            {cliente ? (
              <p className="cobro__cliente"><Icon nombre="user" tamano={16} /> {cliente.nombre} <small>{cliente.tipoDocumento} {cliente.documento}</small></p>
            ) : (
              <div className="cobro__sin-cliente">
                <span>El crédito necesita un cliente registrado.</span>
                <Button tamano="sm" icono="user" onClick={onEscogerCliente}>Escoger cliente</Button>
              </div>
            )}
            <div className="cobro__plazos">
              {PLAZOS_CREDITO.map((dias) => (
                <button key={dias} type="button" className={cx('cobro__chip', plazo === dias && 'cobro__chip--activo')} onClick={() => setValue('plazoDias', String(dias))}>
                  {dias} días
                </button>
              ))}
              <Input etiqueta="Otro plazo" type="number" min={1} max={365} sufijo="días" className="cobro__plazo" {...register('plazoDias')} />
            </div>
            {plazo >= 1 && plazo <= 365 && <p className="cobro__vence">Vence el <strong>{formatearFechaLarga(sumarDias(hoyBogota(), plazo))}</strong></p>}
          </section>
        )}

        <section className="cobro__pagos" aria-label={esCredito ? 'Abono inicial' : 'Pagos'}>
          {esCredito && <h4 className="cobro__subtitulo">Abono inicial <small>(opcional)</small></h4>}
          {fields.map((campo, indice) => {
            const pago = pagos?.[indice];
            const metodo = metodoDe(pago?.metodoPagoId);
            const restanteSinEste = total - (pagado - (Number(pago?.valor) || 0));
            return (
              <div key={campo.id} className="cobro__pago">
                <div className="cobro__pago-fila">
                  <Select aria-label="Método de pago" opciones={opcionesMetodo} className="cobro__metodo" {...register(`pagos.${indice}.metodoPagoId`)} />
                  <Controller
                    name={`pagos.${indice}.valor`}
                    control={control}
                    render={({ field }) => (
                      <MoneyInput aria-label={metodo?.afectaCaja ? 'Efectivo recibido' : 'Valor'} tamano="lg" autoFocus={indice === 0} placeholder={metodo?.afectaCaja ? 'Recibido' : 'Valor'} {...field} />
                    )}
                  />
                  {fields.length > 1 || esCredito ? (
                    <Button variante="ghost" icono="trash" soloIcono aria-label="Quitar este pago" onClick={() => remove(indice)} />
                  ) : null}
                </div>
                {metodo?.afectaCaja && !esCredito && restanteSinEste > 0 && (
                  <div className="cobro__billetes">
                    {billetesRapidos(restanteSinEste).map((valor, i) => (
                      <button key={valor} type="button" className="cobro__chip" onClick={() => setValue(`pagos.${indice}.valor`, valor)}>
                        {i === 0 ? `Exacto ${formatoMoneda(valor)}` : formatoMoneda(valor)}
                      </button>
                    ))}
                  </div>
                )}
                {metodo?.requiereReferencia && (
                  <Input placeholder={`Referencia de ${metodo.nombre}`} aria-label={`Referencia de ${metodo.nombre}`} {...register(`pagos.${indice}.referencia`)} />
                )}
              </div>
            );
          })}
          <Button variante="ghost" icono="plus" onClick={agregarPago} className="cobro__agregar">
            {esCredito && fields.length === 0 ? 'Agregar abono' : 'Otro medio de pago'}
          </Button>
        </section>

        <div className={cx('cobro__resultado', cambio > 0 && 'cobro__resultado--cambio', problema && 'cobro__resultado--falta')} aria-live="polite">
          {esCredito ? (
            <>
              <span>Queda debiendo</span>
              <strong className="tabular">{formatoMoneda(Math.max(0, total - pagado))}</strong>
            </>
          ) : cambio > 0 ? (
            <>
              <span>Cambio</span>
              <strong className="tabular" key={cambio}>{formatoMoneda(cambio)}</strong>
            </>
          ) : (
            <>
              <span>{falta > 0 ? 'Falta' : 'Pago exacto'}</span>
              <strong className="tabular">{formatoMoneda(falta)}</strong>
            </>
          )}
        </div>
        {problema && !(falta > 0 && !esCredito) && <p className="cobro__problema" role="alert">{problema}</p>}
      </form>
    </Modal>
  );
}

export default CobroModal;
