import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Stepper from '../../../components/Stepper/Stepper';
import Input from '../../../components/Input/Input';
import Select from '../../../components/Select/Select';
import Textarea from '../../../components/Textarea/Textarea';
import MoneyInput from '../../../components/MoneyInput/MoneyInput';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Switch from '../../../components/Switch/Switch';
import Button from '../../../components/Button/Button';
import Icon from '../../../components/Icon/Icon';
import ImageUpload from '../../../components/ImageUpload/ImageUpload';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import SelectCategoria from '../components/SelectCategoria/SelectCategoria';
import CompatibilidadesEditor from '../components/CompatibilidadesEditor/CompatibilidadesEditor';
import MarcaModal from '../components/MarcaModal/MarcaModal';
import PresentacionesEditor from '../components/PresentacionesEditor/PresentacionesEditor';
import { PRESENTACION_VACIA, plural } from '../utils/presentaciones';
import {
  obtenerProducto, crearProducto, actualizarProducto, guardarCompatibilidades, subirImagenProducto, quitarImagenProducto
} from '../services/productos.service';
import { listarCategorias, listarMarcasParaSelect } from '../services/catalogos.service';
import { UNIDADES } from '../services/inventario.service';
import { listarProveedores } from '../../compras/services/proveedores.service';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { aplicarErroresApi } from '../../../utils/erroresFormulario';
import { formatoMoneda, formatoNumero, formatoPorcentaje } from '../../../utils/formatoMoneda';
import { urlArchivo } from '../../../utils/archivos';
import { PERMISOS } from '../../../utils/permisos';
import { cx } from '../../../utils/clases';
import './ProductoFormPage.css';

const PASOS = ['Datos', 'Precios', 'Stock', 'Motos e imagen'];

// Campos que se validan al pasar de cada paso al siguiente
const CAMPOS_POR_PASO = [
  ['referencia', 'codigoBarras', 'nombre', 'descripcion', 'categoriaId', 'marcaId', 'proveedorPrincipalId', 'unidad', 'ubicacion'],
  ['comoCompra', 'presentaciones', 'costoCaja', 'vendePorUnidad', 'precioVenta', 'costoInicial', 'iva'],
  ['stockInicial', 'stockCajas', 'stockSueltas', 'stockMinimo'],
  ['compatibilidades']
];

const VACIO = {
  referencia: '', codigoBarras: '', nombre: '', descripcion: '', categoriaId: '', marcaId: '', proveedorPrincipalId: '',
  unidad: 'und', ubicacion: '', costoInicial: null, precioVenta: null, iva: '', stockInicial: '', stockMinimo: '',
  compatibilidades: [],
  // Caja o paquete: 'unidad' = se compra suelto; 'caja' = viene en presentaciones
  comoCompra: 'unidad', presentaciones: [], vendePorUnidad: true, costoCaja: null, stockCajas: '', stockSueltas: ''
};

const OPCIONES_COMPRA = [
  { valor: 'unidad', etiqueta: 'Por unidad', icono: 'box' },
  { valor: 'caja', etiqueta: 'En caja o paquete', icono: 'layers' }
];

// Producto de la API → valores del formulario
const valoresDe = (p) => ({
  ...VACIO,
  referencia: p.referencia,
  codigoBarras: p.codigoBarras,
  nombre: p.nombre,
  descripcion: p.descripcion ?? '',
  categoriaId: p.categoriaId ? String(p.categoriaId) : '',
  marcaId: p.marcaId ? String(p.marcaId) : '',
  proveedorPrincipalId: p.proveedorPrincipalId ? String(p.proveedorPrincipalId) : '',
  unidad: p.unidad,
  ubicacion: p.ubicacion ?? '',
  precioVenta: p.precioVenta,
  iva: String(p.iva),
  stockMinimo: String(p.stockMinimo),
  comoCompra: p.presentaciones?.length ? 'caja' : 'unidad',
  vendePorUnidad: p.vendePorUnidad ?? true,
  presentaciones: (p.presentaciones || []).map((c) => ({
    nombre: c.nombre, unidades: String(c.unidades), precioVenta: c.precioVenta, codigoBarras: c.codigoBarras ?? ''
  })),
  compatibilidades: (p.compatibilidades || []).map((c) => ({
    marcaMoto: c.marcaMoto, modelo: c.modelo, anioDesde: c.anioDesde ?? '', anioHasta: c.anioHasta ?? ''
  }))
});

// Valores del formulario → cuerpo para la API (vacíos fuera)
const aDatos = (v, creando, conProveedor) => {
  const numero = (x) => (x === '' || x === null || x === undefined ? undefined : Number(x));
  const datos = {
    referencia: v.referencia,
    codigoBarras: v.codigoBarras || null,
    nombre: v.nombre,
    descripcion: v.descripcion || null,
    categoriaId: v.categoriaId ? Number(v.categoriaId) : null,
    marcaId: v.marcaId ? Number(v.marcaId) : null,
    // Sin permiso de proveedores el campo no se muestra y no se envía (no se borra el que tenga)
    ...(conProveedor ? { proveedorPrincipalId: v.proveedorPrincipalId ? Number(v.proveedorPrincipalId) : null } : {}),
    unidad: v.unidad,
    ubicacion: v.ubicacion || null,
    precioVenta: v.precioVenta ?? 0,
    iva: numero(v.iva),
    stockMinimo: numero(v.stockMinimo)
  };

  // Caja o paquete: el costo y el stock se escriben por caja y aquí se pasan a unidades
  const enCaja = v.comoCompra === 'caja';
  datos.presentaciones = enCaja
    ? v.presentaciones.map((c) => ({ nombre: c.nombre.trim(), unidades: Number(c.unidades), precioVenta: c.precioVenta ?? 0, codigoBarras: c.codigoBarras || null }))
    : [];
  datos.vendePorUnidad = !enCaja || v.vendePorUnidad;
  const primera = datos.presentaciones[0];
  // Si no se vende suelto, el precio por unidad queda como referencia: el de la caja repartido
  if (enCaja && !v.vendePorUnidad && primera) datos.precioVenta = Math.round(primera.precioVenta / primera.unidades);

  const compatibilidades = v.compatibilidades.map((c) => ({
    marcaMoto: c.marcaMoto, modelo: c.modelo, anioDesde: numero(c.anioDesde) ?? null, anioHasta: numero(c.anioHasta) ?? null
  }));
  if (creando) {
    if (enCaja && primera) {
      datos.stockInicial = (numero(v.stockCajas) ?? 0) * primera.unidades + (numero(v.stockSueltas) ?? 0);
      if (v.costoCaja !== null && v.costoCaja !== undefined) datos.costoInicial = Math.round((v.costoCaja / primera.unidades) * 100) / 100;
    } else {
      datos.stockInicial = numero(v.stockInicial) ?? 0;
      if (v.costoInicial !== null && v.costoInicial !== undefined) datos.costoInicial = v.costoInicial;
    }
    datos.compatibilidades = compatibilidades;
  }
  return { datos, compatibilidades };
};

// Redondea el precio sugerido a la centena (los precios en pesos no llevan unidades sueltas)
const redondearPrecio = (valor) => Math.ceil(valor / 100) * 100;

/**
 * Crear (/inventario/productos/nuevo) o editar (/inventario/productos/:id/editar) un producto
 * en 4 pasos. Cada paso se valida antes de seguir. Al editar, el stock y el costo no se tocan
 * (se cambian con ajustes y compras) y se puede guardar desde cualquier paso.
 */
function ProductoFormPage() {
  const { id } = useParams();
  const creando = !id;
  const navegar = useNavigate();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puedeVerCostos = tienePermiso(PERMISOS.PRODUCTOS_VER_COSTOS);
  const puedeCrearMarcas = tienePermiso(PERMISOS.MARCAS_GESTIONAR);
  const puedeVerProveedores = tienePermiso(PERMISOS.PROVEEDORES_VER);

  const [paso, setPaso] = useState(0);
  const [completados, setCompletados] = useState([]);
  const [carga, setCarga] = useState({ cargando: true, error: null, producto: null });
  const [catalogos, setCatalogos] = useState({ categorias: [], marcas: [], proveedores: [] });
  const [modalMarca, setModalMarca] = useState({ abierto: false, apertura: 0 });
  const [imagenPendiente, setImagenPendiente] = useState(null);
  const [margenDeseado, setMargenDeseado] = useState('');

  const formulario = useForm({ defaultValues: VACIO, mode: 'onTouched' });
  const { register, control, handleSubmit, trigger, reset, setValue, setError, formState: { errors, isSubmitting, isDirty } } = formulario;
  const [precioVenta, costoInicial, comoCompra, vendePorUnidad, presentaciones, costoCaja, stockCajas, stockSueltas] = useWatch({
    control,
    name: ['precioVenta', 'costoInicial', 'comoCompra', 'vendePorUnidad', 'presentaciones', 'costoCaja', 'stockCajas', 'stockSueltas']
  });
  const enCaja = comoCompra === 'caja';
  const primera = enCaja ? presentaciones?.[0] : null;
  const unidadesCaja = Number(primera?.unidades) >= 2 ? Number(primera.unidades) : null;

  useEffect(() => {
    let vigente = true;
    Promise.all([
      listarCategorias({ arbol: true }),
      listarMarcasParaSelect(),
      creando ? null : obtenerProducto(id),
      puedeVerProveedores ? listarProveedores({ limit: 100, activo: 'true' }).then((r) => r.datos) : []
    ])
      .then(([categorias, marcas, producto, proveedores]) => {
        if (!vigente) return;
        setCatalogos({ categorias, marcas, proveedores });
        if (producto) {
          reset(valoresDe(producto));
          setCompletados([0, 1, 2, 3]);
        }
        setCarga({ cargando: false, error: null, producto });
      })
      .catch((error) => vigente && setCarga({ cargando: false, error, producto: null }));
    return () => {
      vigente = false;
    };
  }, [id, creando, reset, puedeVerProveedores]);

  const { cargando, error, producto } = carga;

  // Costo de cada unidad para calcular el margen: al crear, el que escriben (o el de la caja
  // repartido entre lo que trae); al editar, el promedio actual
  const costoCreando = enCaja ? (costoCaja > 0 && unidadesCaja ? costoCaja / unidadesCaja : null) : costoInicial;
  const costo = creando ? costoCreando : producto?.costoPromedio;
  const muestraMargenUnidad = !enCaja || vendePorUnidad;
  const stockTotalCajas = (Number(stockCajas) || 0) * (unidadesCaja ?? 0) + (Number(stockSueltas) || 0);
  const hayCosto = costo !== null && costo !== undefined && costo > 0;
  const margen = hayCosto && precioVenta > 0 ? ((precioVenta - costo) / precioVenta) * 100 : null;
  const pierde = hayCosto && precioVenta !== null && precioVenta < costo;

  const siguiente = async () => {
    if (!(await trigger(CAMPOS_POR_PASO[paso]))) return;
    setCompletados((c) => [...new Set([...c, paso])]);
    setPaso((p) => Math.min(p + 1, PASOS.length - 1));
  };

  // Si la API devuelve un error de un campo, se va al paso donde está ese campo.
  // La API dice "presentaciones[0].codigoBarras" y el formulario "presentaciones.0.codigoBarras"
  const mostrarErrorApi = (err) => {
    const raiz = (campo) => campo?.split(/[.[]/)[0];
    const errores = (err.errors || [])
      .map((e) => ({ ...e, campo: e.campo?.replace(/\[(\d+)\]/g, '.$1') }))
      .filter((e) => CAMPOS_POR_PASO.flat().includes(raiz(e.campo)));
    if (aplicarErroresApi({ errors: errores }, setError)) {
      const campo = raiz(errores[0]?.campo);
      const pasoConError = CAMPOS_POR_PASO.findIndex((campos) => campos.includes(campo));
      if (pasoConError >= 0) setPaso(pasoConError);
    } else {
      toast.error(err.message);
    }
  };

  const guardar = async (valores) => {
    const { datos, compatibilidades } = aDatos(valores, creando, puedeVerProveedores);
    try {
      if (creando) {
        const nuevo = await crearProducto(datos);
        if (imagenPendiente) {
          try {
            await subirImagenProducto(nuevo.id, imagenPendiente.archivo);
          } catch (err) {
            toast.aviso(`El producto se creó, pero la imagen no se pudo subir: ${err.message}`);
          }
        }
        toast.exito(`${nuevo.nombre} creado con el código ${nuevo.codigoBarras}`, { titulo: 'Producto creado' });
        navegar(`/inventario/productos/${nuevo.id}`, { replace: true });
      } else {
        await actualizarProducto(id, datos);
        await guardarCompatibilidades(id, compatibilidades);
        toast.exito('Producto actualizado');
        navegar(`/inventario/productos/${id}`);
      }
    } catch (err) {
      mostrarErrorApi(err);
    }
  };

  const alEnviar = (e) => {
    e.preventDefault();
    // Al crear, Enter en un paso intermedio avanza en lugar de guardar
    if (creando && paso < PASOS.length - 1) {
      siguiente();
      return;
    }
    handleSubmit(guardar, () => toast.error('Revisa los campos marcados en rojo'))(e);
  };

  if (error) {
    return (
      <div className="producto-form">
        <PageHeader titulo="Producto" volverA="/inventario/productos" />
        <EmptyState variante="error" descripcion={error.message} />
      </div>
    );
  }

  return (
    <form className="producto-form" onSubmit={alEnviar} noValidate>
      <PageHeader
        titulo={creando ? 'Nuevo producto' : (producto?.nombre ?? 'Editar producto')}
        descripcion={creando ? 'Completa los 4 pasos. Solo referencia, nombre y precio son obligatorios' : `Referencia ${producto?.referencia ?? ''}`}
        volverA={creando ? '/inventario/productos' : `/inventario/productos/${id}`}
      />

      <Stepper pasos={PASOS} actual={paso} completados={completados} onIr={setPaso} className="producto-form__stepper" />

      <Card className="producto-form__card">
        {cargando ? (
          <div className="producto-form__skeleton">
            {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} forma="rectangulo" alto="3rem" />)}
          </div>
        ) : (
          <>
            {/* Paso 1: datos */}
            <section className="producto-form__paso" hidden={paso !== 0}>
              <div className="producto-form__grid">
                <Input
                  etiqueta="Referencia"
                  requerido
                  placeholder="PF-125-AKT"
                  ayuda="Código interno o del fabricante. Se guarda en mayúsculas"
                  error={errors.referencia?.message}
                  {...register('referencia', { required: 'La referencia es obligatoria', maxLength: { value: 60, message: 'Máximo 60 caracteres' } })}
                />
                <Input
                  etiqueta="Código de barras"
                  icono="barcode"
                  placeholder="Escanéalo o déjalo vacío"
                  ayuda={creando ? 'Si lo dejas vacío, se genera uno interno' : undefined}
                  error={errors.codigoBarras?.message}
                  {...register('codigoBarras', { pattern: { value: /^$|^[A-Za-z0-9-]{4,30}$/, message: 'De 4 a 30 letras, números o guion' } })}
                />
                <Input
                  etiqueta="Nombre"
                  requerido
                  placeholder="Pastillas de freno delanteras"
                  className="producto-form__full"
                  error={errors.nombre?.message}
                  {...register('nombre', { required: 'El nombre es obligatorio', maxLength: { value: 150, message: 'Máximo 150 caracteres' } })}
                />
                <Textarea
                  etiqueta="Descripción"
                  filas={2}
                  className="producto-form__full"
                  error={errors.descripcion?.message}
                  {...register('descripcion', { maxLength: { value: 2000, message: 'Máximo 2000 caracteres' } })}
                />
                <SelectCategoria
                  etiqueta="Categoría"
                  arbol={catalogos.categorias}
                  placeholder="Sin categoría"
                  textoPrincipal=""
                  {...register('categoriaId')}
                />
                <div className="producto-form__marca">
                  {/* Controlado: así, al crear una marca nueva, queda seleccionada cuando ya existe su opción */}
                  <Controller
                    name="marcaId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        etiqueta="Marca"
                        opciones={[{ valor: '', etiqueta: 'Sin marca' }, ...catalogos.marcas.map((m) => ({ valor: String(m.id), etiqueta: m.nombre }))]}
                        {...field}
                      />
                    )}
                  />
                  {puedeCrearMarcas && (
                    <Button variante="ghost" tamano="sm" icono="plus" onClick={() => setModalMarca({ abierto: true, apertura: Date.now() })}>
                      Crear marca
                    </Button>
                  )}
                </div>
                {puedeVerProveedores && (
                  <Controller
                    name="proveedorPrincipalId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        etiqueta="Proveedor principal"
                        ayuda="A quién se le compra normalmente"
                        opciones={[
                          { valor: '', etiqueta: 'Sin proveedor' },
                          ...catalogos.proveedores.map((p) => ({ valor: String(p.id), etiqueta: p.nombre })),
                          // Si el proveedor del producto está inactivo, igual se muestra para no perderlo
                          ...(producto?.proveedorPrincipal && !catalogos.proveedores.some((p) => p.id === producto.proveedorPrincipal.id)
                            ? [{ valor: String(producto.proveedorPrincipal.id), etiqueta: producto.proveedorPrincipal.nombre }]
                            : [])
                        ]}
                        {...field}
                      />
                    )}
                  />
                )}
                <Select
                  etiqueta="Unidad"
                  opciones={Object.entries(UNIDADES).map(([valor, etiqueta]) => ({ valor, etiqueta }))}
                  {...register('unidad')}
                />
                <Input
                  etiqueta="Ubicación"
                  placeholder="Estante A2, bodega…"
                  error={errors.ubicacion?.message}
                  {...register('ubicacion', { maxLength: { value: 60, message: 'Máximo 60 caracteres' } })}
                />
              </div>
            </section>

            {/* Paso 2: precios. Primero cómo se compra: suelto o en caja (con su precio completa) */}
            <section className="producto-form__paso" hidden={paso !== 1}>
              <Controller
                name="comoCompra"
                control={control}
                render={({ field }) => (
                  <div className="producto-form__como">
                  <span className="producto-form__como-titulo">¿Cómo lo compras al proveedor?</span>
                  <SegmentedControl
                    etiqueta="¿Cómo lo compras?"
                    opciones={OPCIONES_COMPRA}
                    valor={field.value}
                    onCambiar={(valor) => {
                      field.onChange(valor);
                      if (valor === 'caja' && !presentaciones?.length) setValue('presentaciones', [PRESENTACION_VACIA], { shouldDirty: true });
                    }}
                  />
                  </div>
                )}
              />

              {enCaja && (
                <div className="producto-form__caja">
                  <p className="producto-form__explica">
                    <Icon nombre="layers" tamano={16} />
                    <span>El stock se cuenta por <strong>unidad</strong>. Vender una caja de 20 descuenta 20; vender una suelta, 1.</span>
                  </p>
                  <PresentacionesEditor control={control} register={register} errors={errors} costoUnidad={(creando || puedeVerCostos) ? costo : null} />
                  {creando && (
                    <Controller
                      name="costoCaja"
                      control={control}
                      render={({ field }) => (
                        <MoneyInput
                          etiqueta={primera?.nombre ? `Costo de la ${primera.nombre.toLowerCase()}${unidadesCaja ? ` x ${unidadesCaja}` : ''}` : 'Costo de la caja'}
                          ayuda={costo > 0 ? `Lo que te costó completa: ${formatoMoneda(costo)} por unidad` : 'Lo que te costó completa. El sistema calcula el costo por unidad'}
                          className="producto-form__costo-caja"
                          {...field}
                        />
                      )}
                    />
                  )}
                  <Switch
                    etiqueta="También se vende suelto (por unidad)"
                    descripcion="Apágalo si solo se vende la caja completa"
                    {...register('vendePorUnidad')}
                  />
                </div>
              )}

              <div className="producto-form__grid">
                {!enCaja && (creando ? (
                  <Controller
                    name="costoInicial"
                    control={control}
                    render={({ field }) => (
                      <MoneyInput etiqueta="Costo" ayuda="Lo que le costó al almacén cada unidad" {...field} />
                    )}
                  />
                ) : puedeVerCostos && (
                  <div className="producto-form__dato">
                    <span>Costo promedio actual</span>
                    <strong className="tabular">{formatoMoneda(producto?.costoPromedio)}</strong>
                    <small>Se actualiza solo con las compras y los ajustes de entrada</small>
                  </div>
                ))}
                {enCaja && !creando && puedeVerCostos && (
                  <div className="producto-form__dato">
                    <span>Costo promedio por unidad</span>
                    <strong className="tabular">{formatoMoneda(producto?.costoPromedio)}</strong>
                    <small>Se actualiza solo con las compras y los ajustes de entrada</small>
                  </div>
                )}
                {muestraMargenUnidad && (
                  <Controller
                    name="precioVenta"
                    control={control}
                    rules={{ validate: (v) => !muestraMargenUnidad || (v !== null && v >= 0) || 'Escribe el precio de venta' }}
                    render={({ field, fieldState }) => (
                      <MoneyInput
                        etiqueta={enCaja ? 'Precio de venta por unidad' : 'Precio de venta'}
                        requerido
                        ayuda={enCaja ? 'Lo que cuesta una suelta (IVA incluido)' : 'Precio final al público (IVA incluido)'}
                        error={fieldState.error?.message}
                        {...field}
                      />
                    )}
                  />
                )}
                <Input
                  etiqueta="IVA"
                  type="number"
                  step="0.01"
                  sufijo="%"
                  placeholder="El del negocio"
                  ayuda="Vacío = el IVA por defecto de la configuración"
                  error={errors.iva?.message}
                  {...register('iva', { min: { value: 0, message: 'Entre 0 y 100' }, max: { value: 100, message: 'Entre 0 y 100' } })}
                />
              </div>

              {muestraMargenUnidad && (creando || puedeVerCostos) && (
                <div className={cx('producto-form__margen', pierde && 'producto-form__margen--pierde')} aria-live="polite">
                  {hayCosto && precioVenta > 0 ? (
                    <>
                      <span>Margen{enCaja ? ' por unidad' : ''} <strong className="tabular">{formatoPorcentaje(margen)}</strong></span>
                      <span>Ganancia por unidad <strong className="tabular">{formatoMoneda(precioVenta - costo)}</strong></span>
                      {pierde && <span className="producto-form__alerta"><Icon nombre="alert-triangle" tamano={16} /> El precio está por debajo del costo</span>}
                    </>
                  ) : (
                    <span>Escribe el costo y el precio para ver el margen</span>
                  )}
                  {hayCosto && (
                    <span className="producto-form__sugerir">
                      <Input
                        aria-label="Margen deseado"
                        type="number"
                        sufijo="%"
                        placeholder="35"
                        value={margenDeseado}
                        onChange={(e) => setMargenDeseado(e.target.value)}
                        className="producto-form__margen-input"
                      />
                      <Button
                        variante="secondary"
                        tamano="sm"
                        disabled={!(Number(margenDeseado) > 0 && Number(margenDeseado) < 100)}
                        onClick={() => setValue('precioVenta', redondearPrecio(costo / (1 - Number(margenDeseado) / 100)), { shouldDirty: true, shouldValidate: true })}
                      >
                        Calcular precio
                      </Button>
                    </span>
                  )}
                </div>
              )}
            </section>

            {/* Paso 3: stock. Con caja se escribe en cajas completas + sueltas */}
            <section className="producto-form__paso" hidden={paso !== 2}>
              <div className="producto-form__grid">
                {creando && enCaja && unidadesCaja ? (
                  <>
                    <Input
                      etiqueta={`${plural(primera.nombre || 'Caja')} completas`}
                      type="number"
                      min={0}
                      placeholder="0"
                      sufijo={`x ${unidadesCaja}`}
                      error={errors.stockCajas?.message}
                      {...register('stockCajas', { min: { value: 0, message: 'Debe ser 0 o más' }, validate: (v) => !v || Number.isInteger(Number(v)) || 'Debe ser un número entero' })}
                    />
                    <Input
                      etiqueta="Unidades sueltas"
                      type="number"
                      min={0}
                      placeholder="0"
                      ayuda="Las que hay fuera de las cajas cerradas"
                      error={errors.stockSueltas?.message}
                      {...register('stockSueltas', { min: { value: 0, message: 'Debe ser 0 o más' }, validate: (v) => !v || Number.isInteger(Number(v)) || 'Debe ser un número entero' })}
                    />
                    <div className="producto-form__dato producto-form__full" aria-live="polite">
                      <span>Stock inicial</span>
                      <strong className="tabular">{formatoNumero(stockTotalCajas)} unidades</strong>
                      <small>Queda registrado como movimiento de inventario</small>
                    </div>
                  </>
                ) : creando ? (
                  <Input
                    etiqueta="Stock inicial"
                    type="number"
                    min={0}
                    placeholder="0"
                    ayuda="Unidades que hay hoy en el almacén. Queda registrado como movimiento"
                    error={errors.stockInicial?.message}
                    {...register('stockInicial', { min: { value: 0, message: 'Debe ser 0 o más' }, validate: (v) => !v || Number.isInteger(Number(v)) || 'Debe ser un número entero' })}
                  />
                ) : (
                  <div className="producto-form__dato">
                    <span>Stock actual</span>
                    <strong className="tabular">{formatoNumero(producto?.stock)}</strong>
                    <small>Se cambia con un <Link to={`/inventario/productos/${id}`}>ajuste de inventario</Link>, una compra o una venta</small>
                  </div>
                )}
                <Input
                  etiqueta="Stock mínimo"
                  type="number"
                  min={0}
                  placeholder="El del negocio"
                  ayuda={enCaja ? 'En unidades. Con esta cantidad o menos, aparece en las alertas' : 'Con esta cantidad o menos, el producto aparece en las alertas'}
                  error={errors.stockMinimo?.message}
                  {...register('stockMinimo', { min: { value: 0, message: 'Debe ser 0 o más' }, validate: (v) => !v || Number.isInteger(Number(v)) || 'Debe ser un número entero' })}
                />
              </div>
            </section>

            {/* Paso 4: compatibilidades e imagen */}
            <section className="producto-form__paso" hidden={paso !== 3}>
              <h3 className="producto-form__titulo">Motos compatibles</h3>
              <CompatibilidadesEditor control={control} register={register} errors={errors} />

              <h3 className="producto-form__titulo">Imagen</h3>
              <ImageUpload
                urlActual={creando ? imagenPendiente?.url : urlArchivo(producto?.imagenUrl)}
                ayuda={creando ? 'Se sube al guardar el producto. PNG, JPG o WEBP de máximo 2 MB' : undefined}
                onSubir={async (archivo, alProgresar) => {
                  if (creando) {
                    if (imagenPendiente) URL.revokeObjectURL(imagenPendiente.url);
                    setImagenPendiente({ archivo, url: URL.createObjectURL(archivo) });
                    return;
                  }
                  const actualizado = await subirImagenProducto(id, archivo, alProgresar);
                  setCarga((c) => ({ ...c, producto: { ...c.producto, imagenUrl: actualizado.imagenUrl } }));
                  toast.exito('Imagen actualizada');
                }}
                onQuitar={async () => {
                  if (creando) {
                    URL.revokeObjectURL(imagenPendiente.url);
                    setImagenPendiente(null);
                    return;
                  }
                  const actualizado = await quitarImagenProducto(id);
                  setCarga((c) => ({ ...c, producto: { ...c.producto, imagenUrl: actualizado.imagenUrl } }));
                }}
              />
            </section>
          </>
        )}
      </Card>

      {!cargando && (
        <div className="producto-form__barra">
          <Button variante="ghost" icono="chevron-left" onClick={() => setPaso((p) => p - 1)} disabled={paso === 0 || isSubmitting}>Atrás</Button>
          <div className="producto-form__barra-derecha">
            {paso < PASOS.length - 1 && (
              <Button variante={creando ? 'primary' : 'secondary'} iconoDerecha="chevron-right" onClick={siguiente} disabled={isSubmitting}>Siguiente</Button>
            )}
            {(!creando || paso === PASOS.length - 1) && (
              <Button type="submit" icono="check" cargando={isSubmitting} disabled={!creando && !isDirty}>
                {creando ? 'Crear producto' : 'Guardar cambios'}
              </Button>
            )}
          </div>
        </div>
      )}

      <MarcaModal
        key={modalMarca.apertura}
        abierto={modalMarca.abierto}
        onClose={() => setModalMarca((m) => ({ ...m, abierto: false }))}
        onGuardada={(marca) => {
          setCatalogos((c) => ({ ...c, marcas: [...c.marcas, marca].sort((a, b) => a.nombre.localeCompare(b.nombre)) }));
          setValue('marcaId', String(marca.id), { shouldDirty: true });
          setModalMarca((m) => ({ ...m, abierto: false }));
        }}
      />
    </form>
  );
}

export default ProductoFormPage;
