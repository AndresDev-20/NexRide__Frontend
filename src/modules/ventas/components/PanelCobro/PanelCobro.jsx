import { useEffect } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import Select from '../../../../components/Select/Select';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import Switch from '../../../../components/Switch/Switch';
import Icon from '../../../../components/Icon/Icon';
import { billetesRapidos, calcularFinanciacion, fechasDeCuotas, sumarDias } from '../../utils/calculosVenta';
import { PLAZOS_CREDITO } from '../../services/ventas.service';
import TotalVenta from '../TotalVenta/TotalVenta';
import { formatoMoneda, formatoPorcentaje } from '../../../../utils/formatoMoneda';
import { formatearFecha, formatearFechaLarga, hoyBogota } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import './PanelCobro.css';

const CUOTAS_RAPIDAS = [3, 6, 12, 24];

/**
 * Cobro de la venta, dentro de la tarjeta "Venta" del punto de venta (sin ventana aparte): se va
 * llenando mientras se agregan productos y "Cobrar" (o F8) la cierra. De arriba a abajo:
 * tarjeta del total (subtotal, descuento, IVA y total a cobrar), forma de pago, pago, notas
 * (`notas`, lo pone el padre), cambio, "Cancelar venta" (`onCancelar`, con `textoCancelar`) y "Cobrar".
 * - Contado: medio de pago y valor. En efectivo se escribe lo recibido, hay billetes rápidos y el
 *   cambio en grande; los demás medios toman el total exacto (se puede escribir otro valor).
 *   "Otro medio de pago" permite pagar con varios medios (solo el efectivo da cambio).
 * - Crédito (con permiso): exige cliente registrado, plazo con su vencimiento y abono opcional.
 * - Financiera (con permiso): exige cliente. Recargo de la financiera (cambiarlo exige permiso de
 *   descuentos), cuota inicial opcional y cuotas o fechas opcionales. Lo financiado no entra a caja.
 * `onCobrar({ tipo, pagos, plazoDias, financiacion })` devuelve una promesa. El padre le cambia la
 * `key` después de cada venta para que arranque limpio.
 * `bloqueo`: texto de por qué no se puede cobrar todavía (carrito vacío, líneas en rojo…).
 */
function PanelCobro({
  total, subtotal = total, descuento = 0, iva = 0, cliente, metodos, cajaAbierta, puedeCredito,
  puedeFinanciera = false, financieras = [], puedeDescuentos = false, bloqueo, notas, onEscogerCliente,
  onCancelar, textoCancelar = 'Cancelar venta', onCobrar
}) {
  const efectivo = metodos.find((m) => m.afectaCaja);
  const otros = metodos.filter((m) => !m.afectaCaja);
  const primerMetodo = cajaAbierta && efectivo ? efectivo : otros[0];
  const conFinanciera = puedeFinanciera && financieras.length > 0;
  const pagoInicial = () => (primerMetodo ? [{ metodoPagoId: String(primerMetodo.id), valor: null, referencia: '' }] : []);

  const { control, register, handleSubmit, setValue, formState: { isSubmitting } } = useForm({
    defaultValues: {
      tipo: 'contado',
      pagos: pagoInicial(),
      plazoDias: '30',
      financieraId: '',
      recargoPorcentaje: '',
      numeroCuotas: '',
      valorCuota: null,
      aprobacion: '',
      conFechas: false,
      primeraFecha: sumarDias(hoyBogota(), 30)
    }
  });
  const { fields, append, remove, replace } = useFieldArray({ control, name: 'pagos' });
  const [tipo, pagos, plazoTexto, financieraId, recargoTexto, cuotasTexto, valorCuotaEscrito, conFechas, primeraFecha] = useWatch({
    control,
    name: ['tipo', 'pagos', 'plazoDias', 'financieraId', 'recargoPorcentaje', 'numeroCuotas', 'valorCuota', 'conFechas', 'primeraFecha']
  });

  // Los medios de pago y el estado de la caja llegan después de montar: si el cajero aún no
  // escribió nada, el primer pago arranca en efectivo (o en el primer medio si la caja está cerrada)
  useEffect(() => {
    if (tipo === 'contado' && (pagos ?? []).every((p) => !Number(p.valor))) replace(pagoInicial());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metodos.length, cajaAbierta]);

  const metodoDe = (id) => metodos.find((m) => String(m.id) === String(id));
  const esEfectivo = (pago) => Boolean(metodoDe(pago?.metodoPagoId)?.afectaCaja);
  const esCredito = tipo === 'credito';
  const esFinanciera = tipo === 'financiera';
  const pagoInicialOpcional = esCredito || esFinanciera;
  const pagoUnico = fields.length === 1;

  // Financiera: si solo hay una, queda escogida. El cliente paga total + recargo
  const financiera = financieras.find((f) => String(f.id) === String(financieraId)) ?? (financieras.length === 1 ? financieras[0] : undefined);
  const recargoPorcentaje = recargoTexto === '' ? Number(financiera?.recargoPorcentaje ?? 0) : Number(recargoTexto);
  const { recargo, totalCliente } = calcularFinanciacion(total, recargoPorcentaje);
  const totalCobro = esFinanciera ? totalCliente : total;

  // De contado, un solo pago que no es efectivo y sin valor escrito = el total exacto
  const valorDe = (pago) => {
    if (Number(pago?.valor) > 0) return Number(pago.valor);
    return !pagoInicialOpcional && pagoUnico && pago && !esEfectivo(pago) ? totalCobro : 0;
  };
  const pagado = (pagos ?? []).reduce((suma, p) => suma + valorDe(p), 0);
  const noEfectivo = (pagos ?? []).filter((p) => !esEfectivo(p)).reduce((suma, p) => suma + valorDe(p), 0);
  const falta = Math.max(0, totalCobro - pagado);
  const cambio = !pagoInicialOpcional ? Math.max(0, pagado - totalCobro) : 0;
  const plazo = Number.parseInt(plazoTexto, 10) || 0;

  const financiado = Math.max(0, totalCliente - pagado);
  const numeroCuotas = Number.parseInt(cuotasTexto, 10) || 0;
  const valorCuota = Number(valorCuotaEscrito) > 0 ? Number(valorCuotaEscrito) : (numeroCuotas ? Math.ceil(financiado / numeroCuotas) : 0);
  const cuotas = esFinanciera && conFechas && numeroCuotas > 0 && primeraFecha ? fechasDeCuotas(primeraFecha, numeroCuotas, valorCuota) : [];

  // Por qué no se puede cobrar todavía (o null si todo está bien)
  const problema = (() => {
    if (bloqueo) return bloqueo;
    if (esCredito) {
      if (!cliente) return 'Para vender a crédito escoge el cliente';
      if (plazo < 1 || plazo > 365) return 'El plazo debe ser de 1 a 365 días';
      if (pagado > total) return 'El abono no puede pasar del total';
    } else if (esFinanciera) {
      if (!cliente) return 'Para vender por financiera escoge el cliente';
      if (!financiera) return 'Escoge la financiera';
      if (!(recargoPorcentaje >= 0 && recargoPorcentaje <= 100)) return 'El recargo debe estar entre 0 % y 100 %';
      if (pagado >= totalCliente) return 'La cuota inicial cubre todo: cóbralo de contado';
      if (cuotasTexto !== '' && (numeroCuotas < 1 || numeroCuotas > 120)) return 'Las cuotas deben ser de 1 a 120';
    } else {
      if (!primerMetodo) return 'No hay medios de pago activos';
      if (falta > 0) return `Faltan ${formatoMoneda(falta)}`;
      if (noEfectivo > total) return 'Solo el efectivo da cambio: los otros pagos deben ser exactos';
    }
    const sinReferencia = (pagos ?? []).find((p) => valorDe(p) > 0 && metodoDe(p.metodoPagoId)?.requiereReferencia && !p.referencia?.trim());
    if (sinReferencia) return `${metodoDe(sinReferencia.metodoPagoId).nombre} necesita la referencia`;
    return null;
  })();

  const cambiarTipo = (nuevo) => {
    setValue('tipo', nuevo);
    // En crédito y financiera los pagos son el abono o la cuota inicial: arrancan vacíos
    replace(nuevo === 'contado' ? pagoInicial() : []);
  };

  const escogerFinanciera = (id) => {
    setValue('financieraId', id);
    const escogida = financieras.find((f) => String(f.id) === String(id));
    setValue('recargoPorcentaje', escogida ? String(escogida.recargoPorcentaje) : '');
  };

  // Dividir el pago: el siguiente medio que no se esté usando, con lo que falta
  const agregarPago = () => {
    // Al pasar de uno a varios pagos, el "total exacto" implícito se vuelve un valor escrito
    if (pagoUnico && !pagoInicialOpcional && pagos?.[0] && !Number(pagos[0].valor) && !esEfectivo(pagos[0])) {
      setValue('pagos.0.valor', totalCobro);
    }
    const usados = new Set((pagos ?? []).map((p) => String(p.metodoPagoId)));
    const siguiente = [...otros, ...(cajaAbierta && efectivo ? [efectivo] : [])].find((m) => !usados.has(String(m.id))) ?? otros[0] ?? efectivo;
    if (!siguiente) return;
    const yaPagado = pagoUnico && pagos?.[0] && !esEfectivo(pagos[0]) && !Number(pagos[0].valor) ? totalCobro : pagado;
    append({ metodoPagoId: String(siguiente.id), valor: pagoInicialOpcional ? null : Math.max(0, totalCobro - yaPagado) || null, referencia: '' });
  };

  const cobrar = handleSubmit(async (valores) => {
    if (problema) return;
    await onCobrar({
      tipo: valores.tipo,
      plazoDias: esCredito ? plazo : undefined,
      pagos: valores.pagos
        .map((p) => ({ metodoPagoId: Number(p.metodoPagoId), valor: valorDe(p), referencia: p.referencia?.trim() || null }))
        .filter((p) => p.valor > 0),
      financiacion: esFinanciera
        ? {
          financieraId: financiera.id,
          recargoPorcentaje,
          numeroCuotas: numeroCuotas || null,
          valorCuota: numeroCuotas ? valorCuota : null,
          aprobacion: valores.aprobacion?.trim() || null,
          cuotas: cuotas.length ? cuotas : undefined
        }
        : undefined
    });
  });

  const metodosDisponibles = metodos.filter((m) => !m.afectaCaja || cajaAbierta);
  const opcionesMetodo = metodosDisponibles.map((m) => ({ valor: String(m.id), etiqueta: m.nombre }));
  const opcionesTipo = [
    { valor: 'contado', etiqueta: 'Contado', icono: 'wallet' },
    ...(puedeCredito ? [{ valor: 'credito', etiqueta: 'Crédito', icono: 'clock' }] : []),
    ...(conFinanciera ? [{ valor: 'financiera', etiqueta: 'Financiera', icono: 'bank' }] : [])
  ];
  const textoBoton = { credito: 'Registrar a crédito', financiera: 'Registrar por financiera' }[tipo] || `Cobrar ${formatoMoneda(totalCobro)}`;

  return (
    <form id="pos-cobro" className={cx('panel-cobro', bloqueo && 'panel-cobro--inactivo')} onSubmit={cobrar} noValidate aria-label="Cobro">
      <TotalVenta
        etiqueta={esFinanciera ? 'Total para el cliente' : 'Total a cobrar'}
        total={totalCobro}
        filas={[
          { etiqueta: 'Subtotal', valor: subtotal, siempre: true },
          { etiqueta: 'Descuento', valor: descuento, signo: '−' },
          { etiqueta: 'IVA incluido', valor: iva },
          esFinanciera && financiera && { etiqueta: `Recargo ${financiera.nombre} ${formatoPorcentaje(recargoPorcentaje, 2)}`, valor: recargo, signo: '+' }
        ]}
      />

      <h3 className="panel-cobro__titulo"><Icon nombre="wallet" tamano={18} /> Pago</h3>

      <div className="panel-cobro__cuerpo">
        {opcionesTipo.length > 1 && (
          <SegmentedControl etiqueta="Forma de pago" valor={tipo} onCambiar={cambiarTipo} opciones={opcionesTipo} className="panel-cobro__tipos" />
        )}

        {!cajaAbierta && efectivo && (
          <p className="panel-cobro__aviso"><Icon nombre="lock" tamano={16} /> Caja cerrada: no se recibe efectivo.</p>
        )}

        {pagoInicialOpcional && (
          cliente && !cliente.esSistema ? (
            <p className="panel-cobro__cliente"><Icon nombre="user" tamano={16} /> {cliente.nombre} <small>{cliente.tipoDocumento} {cliente.documento}</small></p>
          ) : (
            <div className="panel-cobro__sin-cliente">
              <span>{esCredito ? 'El crédito necesita un cliente registrado.' : 'La financiera necesita un cliente registrado.'}</span>
              <Button tamano="sm" icono="user" onClick={onEscogerCliente}>Escoger cliente</Button>
            </div>
          )
        )}

        {esCredito && (
          <section className="panel-cobro__seccion" aria-label="Crédito">
            <span className="panel-cobro__subtitulo">Plazo</span>
            <div className="panel-cobro__chips">
              {PLAZOS_CREDITO.map((dias) => (
                <button key={dias} type="button" className={cx('panel-cobro__chip', plazo === dias && 'panel-cobro__chip--activo')} onClick={() => setValue('plazoDias', String(dias))}>
                  {dias} días
                </button>
              ))}
              <Input aria-label="Otro plazo" type="number" min={1} max={365} sufijo="días" className="panel-cobro__corto" {...register('plazoDias')} />
            </div>
            {plazo >= 1 && plazo <= 365 && <p className="panel-cobro__nota">Vence el <strong>{formatearFechaLarga(sumarDias(hoyBogota(), plazo))}</strong></p>}
          </section>
        )}

        {esFinanciera && (
          <section className="panel-cobro__seccion" aria-label="Financiera">
            <div className="panel-cobro__opciones" role="radiogroup" aria-label="Financiera">
              {financieras.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={f.id === financiera?.id}
                  className={cx('panel-cobro__opcion', f.id === financiera?.id && 'panel-cobro__opcion--activa')}
                  onClick={() => escogerFinanciera(String(f.id))}
                >
                  <Icon nombre="bank" tamano={20} />
                  <span>{f.nombre}</span>
                  <small>+{formatoPorcentaje(f.recargoPorcentaje, 2)}</small>
                </button>
              ))}
            </div>

            {financiera && (
              <div className="panel-cobro__financiera">
                <div className="panel-cobro__par">
                  <Input
                    etiqueta="Recargo"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={100}
                    step="0.01"
                    sufijo="%"
                    disabled={!puedeDescuentos}
                    placeholder={String(financiera.recargoPorcentaje)}
                    {...register('recargoPorcentaje')}
                  />
                  <Input etiqueta="Aprobación" placeholder="Opcional" maxLength={60} {...register('aprobacion')} />
                </div>
                <span className="panel-cobro__subtitulo">Cuotas del cliente <small>(opcional)</small></span>
                <div className="panel-cobro__chips">
                  {CUOTAS_RAPIDAS.map((n) => (
                    <button key={n} type="button" className={cx('panel-cobro__chip', numeroCuotas === n && 'panel-cobro__chip--activo')} onClick={() => setValue('numeroCuotas', String(n))}>
                      {n}
                    </button>
                  ))}
                  <Input aria-label="Otro número de cuotas" type="number" min={1} max={120} placeholder="Otro" className="panel-cobro__corto" {...register('numeroCuotas')} />
                </div>
                {numeroCuotas > 0 && (
                  <>
                    <Controller
                      name="valorCuota"
                      control={control}
                      render={({ field }) => (
                        <MoneyInput etiqueta="Valor de cada cuota" placeholder={formatoMoneda(Math.ceil(financiado / numeroCuotas))} ayuda="Vacío = se calcula solo" {...field} />
                      )}
                    />
                    <Controller
                      name="conFechas"
                      control={control}
                      render={({ field }) => (
                        <Switch etiqueta="Anotar las fechas de las cuotas" checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />
                      )}
                    />
                  </>
                )}
                {cuotas.length > 0 && (
                  <>
                    <Input etiqueta="Primera cuota" type="date" min={hoyBogota()} {...register('primeraFecha')} />
                    <ol className="panel-cobro__cuotas">
                      {cuotas.map((c, i) => (
                        <li key={c.fecha} style={{ '--i': i }}>
                          <span>Cuota {i + 1}</span>
                          <span>{formatearFecha(c.fecha)}</span>
                          <strong className="tabular">{formatoMoneda(c.valor)}</strong>
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </div>
            )}
          </section>
        )}

        <section className="panel-cobro__seccion" aria-label={{ credito: 'Abono inicial', financiera: 'Cuota inicial' }[tipo] || 'Medio de pago'}>
          {pagoInicialOpcional && (
            <span className="panel-cobro__subtitulo">
              {esCredito ? 'Abono inicial' : 'Cuota inicial que paga aquí'} <small>(opcional)</small>
            </span>
          )}

          {fields.map((campo, indice) => {
            const pago = pagos?.[indice];
            const metodo = metodoDe(pago?.metodoPagoId);
            const restanteSinEste = totalCobro - (pagado - valorDe(pago));
            const efectivoContado = metodo?.afectaCaja && !pagoInicialOpcional;
            return (
              <div key={campo.id} className="panel-cobro__pago">
                <div className="panel-cobro__par">
                  <Select etiqueta="Medio" opciones={opcionesMetodo} {...register(`pagos.${indice}.metodoPagoId`)} />
                  <Controller
                    name={`pagos.${indice}.valor`}
                    control={control}
                    render={({ field }) => (
                      <MoneyInput
                        etiqueta={efectivoContado ? 'Recibido' : 'Valor'}
                        placeholder={efectivoContado ? 'Con cuánto paga' : (pagoInicialOpcional || !pagoUnico ? '$ 0' : formatoMoneda(totalCobro))}
                        {...field}
                      />
                    )}
                  />
                </div>

                {efectivoContado && restanteSinEste > 0 && (
                  <div className="panel-cobro__chips">
                    {billetesRapidos(restanteSinEste).map((valor, i) => (
                      <button key={valor} type="button" className={cx('panel-cobro__chip', i === 0 && 'panel-cobro__chip--exacto')} onClick={() => setValue(`pagos.${indice}.valor`, valor)}>
                        {i === 0 ? `Exacto ${formatoMoneda(valor)}` : formatoMoneda(valor)}
                      </button>
                    ))}
                  </div>
                )}
                {metodo?.requiereReferencia && (
                  <Input etiqueta="Referencia" placeholder={`Referencia de ${metodo.nombre}`} {...register(`pagos.${indice}.referencia`)} />
                )}
                {(!pagoUnico || pagoInicialOpcional) && (
                  <button type="button" className="panel-cobro__quitar" onClick={() => remove(indice)}>
                    <Icon nombre="trash" tamano={14} /> Quitar este pago
                  </button>
                )}
              </div>
            );
          })}

          {metodosDisponibles.length > 0 && (
            <Button variante="secondary" icono="plus" onClick={agregarPago} className="panel-cobro__agregar">
              {pagoInicialOpcional && fields.length === 0 ? (esFinanciera ? 'Agregar cuota inicial' : 'Agregar abono') : 'Otro medio de pago'}
            </Button>
          )}
        </section>

        {notas}
      </div>

      <footer className="panel-cobro__pie">
        <div
          className={cx('panel-cobro__resultado', cambio > 0 && 'panel-cobro__resultado--cambio', esFinanciera && 'panel-cobro__resultado--financiera', !bloqueo && falta > 0 && !pagoInicialOpcional && 'panel-cobro__resultado--falta')}
          aria-live="polite"
        >
          {esCredito ? (
            <>
              <span>Queda debiendo</span>
              <strong className="tabular">{formatoMoneda(Math.max(0, total - pagado))}</strong>
            </>
          ) : esFinanciera ? (
            <>
              <span>Pone {financiera ? financiera.nombre : 'la financiera'}<small>No entra a la caja</small></span>
              <strong className="tabular" key={financiado}>{formatoMoneda(financiado)}</strong>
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
        {problema && !(falta > 0 && !pagoInicialOpcional && !bloqueo) && <p className="panel-cobro__problema" role="alert">{problema}</p>}
        {/* `onCancelar` null = no hay nada que cancelar (el botón se ve apagado) */}
        {onCancelar !== undefined && (
          <Button variante="secondary" icono="close" anchoCompleto onClick={onCancelar ?? undefined} disabled={isSubmitting || !onCancelar} className="panel-cobro__cancelar">
            {textoCancelar}
          </Button>
        )}
        <Button type="submit" tamano="lg" icono="check" anchoCompleto cargando={isSubmitting} disabled={Boolean(problema)} className="panel-cobro__registrar">
          {textoBoton} <kbd>F8</kbd>
        </Button>
      </footer>
    </form>
  );
}

export default PanelCobro;
