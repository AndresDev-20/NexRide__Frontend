import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker, useNavigate, useSearchParams } from 'react-router-dom';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Input from '../../../components/Input/Input';
import Autocomplete from '../../../components/Autocomplete/Autocomplete';
import LectorCodigo from '../../../components/LectorCodigo/LectorCodigo';
import EmptyState from '../../../components/EmptyState/EmptyState';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import CheckExito from '../../../components/CheckExito/CheckExito';
import LineaCompra from '../components/LineaCompra/LineaCompra';
import PagoCompra from '../components/PagoCompra/PagoCompra';
import ResumenCompra from '../components/ResumenCompra/ResumenCompra';
import ProveedorModal from '../components/ProveedorModal/ProveedorModal';
import { registrarCompra } from '../services/compras.service';
import { buscarProveedores, obtenerProveedor } from '../services/proveedores.service';
import { listarProductos, buscarPorCodigo } from '../../inventario/services/productos.service';
import { useMetodosPago } from '../hooks/useMetodosPago';
import { usePermiso } from '../../../hooks/usePermiso';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { calcularTotales, vencimientoSugerido } from '../utils/calculosCompra';
import { formatoMoneda } from '../../../utils/formatoMoneda';
import { formatearFechaLarga, hoyBogota } from '../../../utils/fechas';
import './NuevaCompraPage.css';

// Una línea nueva arranca con el costo promedio actual como referencia
const lineaNueva = (producto) => ({
  producto,
  cantidad: '1',
  costoUnitario: producto.costoPromedio ? Math.round(producto.costoPromedio) : null,
  descuento: null,
  ivaPorcentaje: '0',
  precioVentaNuevo: null
});

/**
 * Nueva compra (pensada para tablet):
 * - Proveedor (buscador; también llega con ?proveedor=ID), fecha, factura y notas.
 * - Productos con el lector de código o el buscador; si ya está en la lista, suma 1.
 * - Cada línea muestra en vivo el costo promedio que va a quedar y el precio sugerido.
 * - Contado (método de pago) o crédito (vencimiento y abono inicial).
 * - Pide confirmación antes de registrar y avisa si se sale con la compra a medias.
 * El backend recalcula todo al guardar.
 */
function NuevaCompraPage() {
  const navegar = useNavigate();
  const toast = useToast();
  const [parametros] = useSearchParams();
  const metodos = useMetodosPago();
  const puedeCrearProveedor = usePermiso(PERMISOS.PROVEEDORES_CREAR);
  const hoy = hoyBogota();

  const { control, register, handleSubmit, setValue, getValues, trigger, formState: { errors } } = useForm({
    defaultValues: {
      proveedor: null,
      fecha: hoy,
      facturaProveedor: '',
      notas: '',
      tipo: 'contado',
      metodoPagoId: '',
      fechaVencimiento: '',
      abonoValor: null,
      abonoMetodoPagoId: '',
      abonoReferencia: '',
      lineas: []
    }
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'lineas', keyName: 'clave' });
  const [proveedor, lineas, tipo] = useWatch({ control, name: ['proveedor', 'lineas', 'tipo'] });

  const [textoProveedor, setTextoProveedor] = useState('');
  const [textoProducto, setTextoProducto] = useState('');
  const [modalProveedor, setModalProveedor] = useState({ abierto: false, apertura: 0 });
  const [confirmando, setConfirmando] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [exito, setExito] = useState(null);
  // Se marca al registrar para que el aviso de "cambios sin guardar" no interrumpa la navegación
  const registrada = useRef(false);

  const totales = calcularTotales(lineas ?? []);
  const unidades = (lineas ?? []).reduce((suma, l) => suma + (Number(l.cantidad) || 0), 0);
  const hayCambios = fields.length > 0 || Boolean(proveedor);

  // Proveedor que viene del detalle del proveedor (?proveedor=12)
  useEffect(() => {
    const id = parametros.get('proveedor');
    if (!id) return;
    obtenerProveedor(id).then((p) => p.activo && setValue('proveedor', p)).catch(() => {});
  }, [parametros, setValue]);

  // Aviso al salir con la compra a medias (navegación interna y cierre de pestaña)
  const bloqueo = useBlocker(({ currentLocation, nextLocation }) => (
    hayCambios && !registrada.current && currentLocation.pathname !== nextLocation.pathname
  ));
  useEffect(() => {
    if (!hayCambios) return undefined;
    const avisar = (evento) => {
      if (registrada.current) return;
      evento.preventDefault();
    };
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [hayCambios]);

  const agregarProducto = useCallback((producto) => {
    const actuales = getValues('lineas');
    const indice = actuales.findIndex((l) => l.producto.id === producto.id);
    if (indice >= 0) {
      setValue(`lineas.${indice}.cantidad`, String((Number(actuales[indice].cantidad) || 0) + 1), { shouldDirty: true });
      toast.info(`${producto.nombre}: +1`, { duracion: 1500 });
      return;
    }
    append(lineaNueva(producto));
  }, [append, getValues, setValue, toast]);

  const buscarProductosActivos = useCallback((q) => listarProductos({ q, estado: 'activos', limit: 8 }).then((r) => r.datos), []);

  // Primero se valida el formulario; luego se pide confirmación con el resumen
  const revisar = handleSubmit((valores) => {
    if (!valores.proveedor) {
      toast.error('Escoge el proveedor');
      return;
    }
    if (valores.lineas.length === 0) {
      toast.error('Agrega al menos un producto');
      return;
    }
    if (valores.tipo === 'credito' && totales.total <= 0) {
      toast.error('Una compra a crédito debe tener un total mayor a 0');
      return;
    }
    setConfirmando(valores);
  }, () => toast.error('Revisa los campos marcados en rojo'));

  const registrar = async () => {
    const v = confirmando;
    setGuardando(true);
    try {
      const compra = await registrarCompra({
        proveedorId: v.proveedor.id,
        tipo: v.tipo,
        fecha: v.fecha,
        facturaProveedor: v.facturaProveedor || null,
        notas: v.notas || null,
        metodoPagoId: v.tipo === 'contado' ? Number(v.metodoPagoId) : undefined,
        fechaVencimiento: v.tipo === 'credito' && v.fechaVencimiento ? v.fechaVencimiento : undefined,
        abonoInicial: v.tipo === 'credito' && v.abonoValor
          ? { valor: v.abonoValor, metodoPagoId: Number(v.abonoMetodoPagoId), referencia: v.abonoReferencia || null }
          : undefined,
        detalles: v.lineas.map((l) => ({
          productoId: l.producto.id,
          cantidad: Number(l.cantidad),
          costoUnitario: l.costoUnitario,
          descuento: l.descuento || 0,
          ivaPorcentaje: Number(l.ivaPorcentaje) || 0,
          ...(l.precioVentaNuevo !== null && l.precioVentaNuevo !== undefined ? { precioVentaNuevo: l.precioVentaNuevo } : {})
        }))
      });
      registrada.current = true;
      setConfirmando(null);
      setExito(compra);
      // El check se ve un momento y luego se abre el detalle de la compra
      setTimeout(() => navegar(`/compras/${compra.id}`, { replace: true }), 1400);
    } catch (error) {
      setConfirmando(null);
      toast.error(error.errors?.[0]?.mensaje ? `${error.message}: ${error.errors[0].mensaje}` : error.message);
    } finally {
      setGuardando(false);
    }
  };

  const vence = confirmando?.tipo === 'credito'
    ? confirmando.fechaVencimiento || vencimientoSugerido(confirmando.fecha, confirmando.proveedor.diasCredito)
    : null;

  return (
    <div className="nueva-compra">
      <PageHeader titulo="Nueva compra" descripcion="Registra la mercancía que llegó del proveedor" volverA="/compras" />

      <form className="nueva-compra__layout" onSubmit={revisar} noValidate>
        <div className="nueva-compra__principal">
          <Card titulo="Proveedor y factura">
            <div className="nueva-compra__encabezado">
              {proveedor ? (
                <div className="nueva-compra__proveedor">
                  <span>
                    <strong>{proveedor.nombre}</strong>
                    <small>NIT {proveedor.nit} · {proveedor.diasCredito ? `${proveedor.diasCredito} días de crédito` : 'De contado'}</small>
                  </span>
                  <Button variante="ghost" tamano="sm" onClick={() => setValue('proveedor', null)}>Cambiar</Button>
                </div>
              ) : (
                <div className="nueva-compra__buscar-proveedor">
                  <Autocomplete
                    etiqueta="Proveedor"
                    requerido
                    placeholder="Nombre o NIT"
                    valor={textoProveedor}
                    onCambiarTexto={setTextoProveedor}
                    buscar={buscarProveedores}
                    claveOpcion={(p) => p.id}
                    renderOpcion={(p) => <>{p.nombre} <small>NIT {p.nit}</small></>}
                    onSeleccionar={(p) => {
                      setValue('proveedor', p);
                      setTextoProveedor('');
                    }}
                  />
                  {puedeCrearProveedor && (
                    <Button variante="ghost" tamano="sm" icono="plus" onClick={() => setModalProveedor((m) => ({ abierto: true, apertura: m.apertura + 1 }))}>
                      Crear proveedor
                    </Button>
                  )}
                </div>
              )}
              <Input
                etiqueta="Fecha"
                type="date"
                max={hoy}
                error={errors.fecha?.message}
                {...register('fecha', { required: 'Escoge la fecha', validate: (f) => f <= hoy || 'No puede ser futura' })}
              />
              <Input
                etiqueta="Factura del proveedor"
                placeholder="FV-10234"
                error={errors.facturaProveedor?.message}
                {...register('facturaProveedor', { maxLength: { value: 40, message: 'Máximo 40 caracteres' } })}
              />
            </div>
          </Card>

          <Card titulo="Productos">
            <div className="nueva-compra__agregar">
              <LectorCodigo
                placeholder="Escanea el código para agregarlo"
                onCodigo={async (codigo) => agregarProducto(await buscarPorCodigo(codigo))}
              />
              <Autocomplete
                etiqueta="O búscalo"
                placeholder="Nombre, referencia o moto"
                valor={textoProducto}
                onCambiarTexto={setTextoProducto}
                buscar={buscarProductosActivos}
                claveOpcion={(p) => p.id}
                renderOpcion={(p) => <>{p.nombre} <small>{p.referencia} · stock {p.stock}</small></>}
                onSeleccionar={(p) => {
                  agregarProducto(p);
                  setTextoProducto('');
                }}
              />
            </div>

            {fields.length === 0 ? (
              <EmptyState compacto icono="box" titulo="Sin productos" descripcion="Escanea o busca los productos que llegaron" />
            ) : (
              <div className="nueva-compra__lineas">
                {fields.map((campo, indice) => (
                  <LineaCompra
                    key={campo.clave}
                    indice={indice}
                    producto={campo.producto}
                    control={control}
                    register={register}
                    errores={errors.lineas?.[indice]}
                    onQuitar={() => remove(indice)}
                    onUsarPrecio={(precio) => setValue(`lineas.${indice}.precioVentaNuevo`, precio)}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card titulo="Notas">
            <Input placeholder="Opcional: llegó incompleto, viene con garantía…" aria-label="Notas" {...register('notas', { maxLength: { value: 500, message: 'Máximo 500 caracteres' } })} />
          </Card>
        </div>

        <aside className="nueva-compra__lateral">
          <Card titulo="Pago" className="nueva-compra__pago">
            <PagoCompra control={control} register={register} errors={errors} metodos={metodos} proveedor={proveedor} total={totales.total} />
          </Card>
          <Card titulo="Resumen" className="nueva-compra__resumen">
            <ResumenCompra totales={totales} lineas={fields.length} unidades={unidades} />
            <Button type="submit" tamano="lg" icono="check" anchoCompleto disabled={fields.length === 0} className="nueva-compra__registrar">
              Registrar compra
            </Button>
          </Card>
        </aside>

        {/* En móvil: barra fija abajo con el total y el botón */}
        <div className="nueva-compra__barra">
          <span>
            <small>Total {tipo === 'credito' ? 'a crédito' : 'de contado'}</small>
            <strong className="tabular">{formatoMoneda(totales.total)}</strong>
          </span>
          <Button type="submit" icono="check" disabled={fields.length === 0}>Registrar</Button>
        </div>
      </form>

      <ProveedorModal
        key={modalProveedor.apertura}
        abierto={modalProveedor.abierto}
        proveedor={null}
        onClose={() => setModalProveedor((m) => ({ ...m, abierto: false }))}
        onGuardado={(p) => {
          setModalProveedor((m) => ({ ...m, abierto: false }));
          setValue('proveedor', p);
          trigger('fechaVencimiento');
        }}
      />

      <ConfirmDialog
        abierto={Boolean(confirmando)}
        titulo={`¿Registrar la compra por ${formatoMoneda(totales.total)}?`}
        mensaje={confirmando && (
          `${confirmando.proveedor.nombre} · ${confirmando.lineas.length} producto(s), ${unidades} unidad(es). `
          + (confirmando.tipo === 'credito'
            ? `A crédito, vence el ${formatearFechaLarga(vence)}${confirmando.abonoValor ? ` con abono de ${formatoMoneda(confirmando.abonoValor)}` : ''}.`
            : `De contado con ${metodos.find((m) => String(m.id) === String(confirmando.metodoPagoId))?.nombre ?? ''}.`)
          + ' El stock y los costos se actualizan de inmediato.'
        )}
        textoConfirmar="Sí, registrar"
        variante="primary"
        cargando={guardando}
        onConfirm={registrar}
        onCancel={() => setConfirmando(null)}
      />

      <ConfirmDialog
        abierto={bloqueo.state === 'blocked'}
        titulo="¿Salir sin registrar la compra?"
        mensaje="Se pierden los productos y datos que llevas."
        textoConfirmar="Sí, salir"
        variante="warning"
        onConfirm={() => bloqueo.proceed?.()}
        onCancel={() => bloqueo.reset?.()}
      />

      <CheckExito visible={Boolean(exito)} titulo="¡Compra registrada!" detalle={exito && `${exito.numero} · ${formatoMoneda(exito.total)}`} />
    </div>
  );
}

export default NuevaCompraPage;
