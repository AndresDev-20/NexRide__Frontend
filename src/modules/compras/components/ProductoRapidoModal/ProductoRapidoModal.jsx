import { useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Icon from '../../../../components/Icon/Icon';
import Input from '../../../../components/Input/Input';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import Select from '../../../../components/Select/Select';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import Switch from '../../../../components/Switch/Switch';
import SelectCategoria from '../../../inventario/components/SelectCategoria/SelectCategoria';
import { crearProducto, actualizarProducto } from '../../../inventario/services/productos.service';
import { listarCategorias, listarMarcasParaSelect } from '../../../inventario/services/catalogos.service';
import { useToast } from '../../../../hooks/useToast';
import { aplicarErroresApi } from '../../../../utils/erroresFormulario';
import { formatoMoneda, formatoPorcentaje } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './ProductoRapidoModal.css';

const CAMPOS = ['referencia', 'nombre', 'codigoBarras', 'categoriaId', 'marcaId', 'ubicacion', 'stockMinimo', 'precioVenta'];
const OPCIONES_COMPRA = [
  { valor: 'unidad', etiqueta: 'Por unidad', icono: 'box' },
  { valor: 'caja', etiqueta: 'En caja o paquete', icono: 'layers' }
];

// Valores iniciales: al crear, lo que ya escribieron en el buscador o el lector
const valoresIniciales = (producto, sugerido) => ({
  referencia: producto?.referencia ?? sugerido?.referencia ?? '',
  nombre: producto?.nombre ?? sugerido?.nombre ?? '',
  codigoBarras: producto?.codigoBarras ?? sugerido?.codigoBarras ?? '',
  categoriaId: producto?.categoriaId ? String(producto.categoriaId) : '',
  marcaId: producto?.marcaId ? String(producto.marcaId) : '',
  ubicacion: producto?.ubicacion ?? '',
  stockMinimo: producto ? String(producto.stockMinimo ?? '') : '',
  precioVenta: producto?.precioVenta ?? null,
  comoCompra: 'unidad',
  cajaNombre: 'Caja',
  cajaUnidades: '',
  cajaPrecio: null,
  vendePorUnidad: true,
  costo: null
});

/**
 * Crear un producto sin salir de la compra (o corregir uno que ya está en ella).
 * - Crear: solo lo necesario para comprarlo. No pide stock (entra con la compra). El proveedor
 *   de la compra queda como proveedor principal. `costo` es opcional: no se guarda en el
 *   producto, solo llena el costo de la línea. Al guardar, la página lo agrega a la compra.
 * - Editar (`producto`): datos básicos y precio de venta. Las cajas se cambian en Inventario.
 * `sugerido` = { nombre | referencia | codigoBarras } con lo que escribieron antes de abrirlo.
 * El padre le cambia la `key` en cada apertura para que arranque limpio.
 *   onGuardado(producto, { costo })  → costo de la línea (por caja si se compra en caja) o null
 */
function ProductoRapidoModal({ abierto, producto, sugerido, proveedorId, onClose, onGuardado }) {
  const toast = useToast();
  const editando = Boolean(producto);
  const [catalogos, setCatalogos] = useState({ categorias: [], marcas: [] });
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: valoresIniciales(producto, sugerido),
    mode: 'onTouched'
  });
  const [comoCompra, cajaUnidades, cajaPrecio, vendePorUnidad, precioVenta, costo] = useWatch({
    control, name: ['comoCompra', 'cajaUnidades', 'cajaPrecio', 'vendePorUnidad', 'precioVenta', 'costo']
  });
  const enCaja = !editando && comoCompra === 'caja';
  const unidadesCaja = Number(cajaUnidades) >= 2 ? Number(cajaUnidades) : null;

  useEffect(() => {
    if (!abierto) return undefined;
    let vigente = true;
    Promise.all([listarCategorias({ arbol: true }), listarMarcasParaSelect()])
      .then(([categorias, marcas]) => vigente && setCatalogos({ categorias, marcas }))
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [abierto]);

  // Margen en vivo con el costo de esta compra (si lo escriben)
  const precioComparar = enCaja ? cajaPrecio : precioVenta;
  const margen = costo > 0 && precioComparar > 0 ? ((precioComparar - costo) / precioComparar) * 100 : null;

  const guardar = async (v) => {
    const datos = {
      referencia: v.referencia.trim(),
      nombre: v.nombre.trim(),
      codigoBarras: v.codigoBarras.trim() || null,
      categoriaId: v.categoriaId ? Number(v.categoriaId) : null,
      marcaId: v.marcaId ? Number(v.marcaId) : null,
      ubicacion: v.ubicacion.trim() || null,
      ...(v.stockMinimo !== '' ? { stockMinimo: Number(v.stockMinimo) } : {}),
      precioVenta: v.precioVenta ?? 0
    };
    if (!editando) {
      datos.stockInicial = 0;
      if (proveedorId) datos.proveedorPrincipalId = proveedorId;
      if (enCaja) {
        datos.presentaciones = [{ nombre: v.cajaNombre.trim(), unidades: Number(v.cajaUnidades), precioVenta: v.cajaPrecio ?? 0, codigoBarras: null }];
        datos.vendePorUnidad = v.vendePorUnidad;
        // Si no se vende suelto, el precio por unidad queda de referencia: el de la caja repartido
        if (!v.vendePorUnidad) datos.precioVenta = Math.round((v.cajaPrecio ?? 0) / Number(v.cajaUnidades));
      }
    }
    try {
      const guardado = editando ? await actualizarProducto(producto.id, datos) : await crearProducto(datos);
      onGuardado(guardado, { costo: editando ? null : v.costo ?? null });
    } catch (error) {
      if (!aplicarErroresApi(error, setError, CAMPOS)) toast.error(error.message);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={isSubmitting ? undefined : onClose}
      tamano="lg"
      titulo={editando ? 'Editar producto' : 'Nuevo producto'}
      descripcion={editando
        ? 'Los cambios quedan guardados en el inventario de una vez'
        : 'Se crea en el inventario y queda agregado a esta compra. El stock entra con la compra.'}
      pie={(
        <>
          <Button variante="secondary" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" form="producto-rapido" icono={editando ? 'check' : 'plus'} cargando={isSubmitting}>
            {editando ? 'Guardar cambios' : 'Crear y agregar'}
          </Button>
        </>
      )}
    >
      <form
        id="producto-rapido"
        className="producto-rapido"
        onSubmit={(e) => {
          // Va dentro del formulario de la compra: que el submit no llegue hasta él
          e.stopPropagation();
          handleSubmit(guardar, () => toast.error('Revisa los campos marcados en rojo'))(e);
        }}
        noValidate
      >
        <section className="producto-rapido__seccion" style={{ '--i': 0 }}>
          <h3 className="producto-rapido__titulo"><span>1</span> Datos del producto</h3>
          <div className="producto-rapido__grid">
            <Input
              etiqueta="Nombre"
              requerido
              data-autofocus={sugerido?.nombre ? undefined : true}
              placeholder="Pastillas de freno delanteras"
              className="producto-rapido__ancho"
              error={errors.nombre?.message}
              {...register('nombre', { required: 'El nombre es obligatorio', maxLength: { value: 150, message: 'Máximo 150 caracteres' } })}
            />
            <Input
              etiqueta="Referencia"
              requerido
              data-autofocus={sugerido?.nombre ? true : undefined}
              placeholder="PF-AKT125"
              error={errors.referencia?.message}
              {...register('referencia', { required: 'La referencia es obligatoria', maxLength: { value: 60, message: 'Máximo 60 caracteres' } })}
            />
            <Input
              etiqueta="Código de barras"
              icono="barcode"
              placeholder="Vacío = se genera uno"
              ayuda={editando ? undefined : 'Puedes escanearlo aquí'}
              error={errors.codigoBarras?.message}
              {...register('codigoBarras', { pattern: { value: /^$|^[A-Za-z0-9-]{4,30}$/, message: 'De 4 a 30 letras, números o guion' } })}
            />
            <SelectCategoria arbol={catalogos.categorias} etiqueta="Categoría" placeholder="Sin categoría" error={errors.categoriaId?.message} {...register('categoriaId')} />
            <Select
              etiqueta="Marca"
              placeholder="Sin marca"
              opciones={catalogos.marcas.map((m) => ({ valor: String(m.id), etiqueta: m.nombre }))}
              error={errors.marcaId?.message}
              {...register('marcaId')}
            />
            <Input etiqueta="Ubicación" icono="store" placeholder="Estante B-3" error={errors.ubicacion?.message} {...register('ubicacion', { maxLength: { value: 60, message: 'Máximo 60 caracteres' } })} />
            <Input
              etiqueta="Stock mínimo"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Avisa cuando queden…"
              error={errors.stockMinimo?.message}
              {...register('stockMinimo', { min: { value: 0, message: 'Mínimo 0' }, validate: (x) => x === '' || Number.isInteger(Number(x)) || 'Debe ser entero' })}
            />
          </div>
        </section>

        <section className="producto-rapido__seccion" style={{ '--i': 1 }}>
          <h3 className="producto-rapido__titulo"><span>2</span> {editando ? 'Precio de venta' : '¿Cómo lo compras y a cuánto lo vendes?'}</h3>

          {!editando && (
            <Controller
              name="comoCompra"
              control={control}
              render={({ field }) => (
                <SegmentedControl etiqueta="Cómo lo compras" opciones={OPCIONES_COMPRA} valor={field.value} onCambiar={field.onChange} className="producto-rapido__como" />
              )}
            />
          )}

          {enCaja && (
            <div className="producto-rapido__caja">
              <Input
                etiqueta="Se llama"
                placeholder="Caja, Paquete, Blíster"
                error={errors.cajaNombre?.message}
                {...register('cajaNombre', {
                  validate: (x, v) => v.comoCompra !== 'caja' || Boolean(x.trim()) || 'Escribe el nombre',
                  maxLength: { value: 40, message: 'Máximo 40 caracteres' }
                })}
              />
              <Input
                etiqueta="Unidades que trae"
                requerido
                type="number"
                inputMode="numeric"
                min={2}
                sufijo="und"
                error={errors.cajaUnidades?.message}
                {...register('cajaUnidades', {
                  validate: (x, v) => v.comoCompra !== 'caja' || (Number.isInteger(Number(x)) && Number(x) >= 2) || 'Escribe de cuántas unidades (2 o más)'
                })}
              />
              <Controller
                name="cajaPrecio"
                control={control}
                rules={{ validate: (x, v) => v.comoCompra !== 'caja' || (x !== null && x !== undefined) || 'Escribe el precio de la caja' }}
                render={({ field, fieldState }) => <MoneyInput etiqueta="Precio de venta de la caja" requerido error={fieldState.error?.message} {...field} />}
              />
              <Controller
                name="vendePorUnidad"
                control={control}
                render={({ field }) => (
                  <Switch
                    etiqueta="También se vende suelto"
                    descripcion={unidadesCaja ? `Se puede vender 1 de las ${unidadesCaja} unidades` : 'Se puede abrir la caja y vender por unidad'}
                    checked={field.value}
                    onChange={(e) => field.onChange(e.target.checked)}
                    className="producto-rapido__ancho"
                  />
                )}
              />
            </div>
          )}

          <div className="producto-rapido__grid">
            {(!enCaja || vendePorUnidad) && (
              <Controller
                name="precioVenta"
                control={control}
                rules={{ validate: (x, v) => (!editando && v.comoCompra === 'caja' && !v.vendePorUnidad) || (x !== null && x !== undefined) || 'Escribe el precio de venta' }}
                render={({ field, fieldState }) => (
                  <MoneyInput etiqueta={enCaja ? 'Precio de venta por unidad' : 'Precio de venta'} requerido error={fieldState.error?.message} {...field} />
                )}
              />
            )}
            {!editando && (
              <Controller
                name="costo"
                control={control}
                render={({ field }) => (
                  <MoneyInput
                    etiqueta={enCaja ? 'Costo de la caja en esta compra' : 'Costo en esta compra'}
                    ayuda="Opcional: llena el costo de la línea"
                    {...field}
                  />
                )}
              />
            )}
          </div>

          {margen !== null && (
            <p className={cx('producto-rapido__margen', margen < 15 && 'producto-rapido__margen--bajo')} role="status">
              <Icon nombre={margen < 15 ? 'alert-triangle' : 'trending-up'} tamano={16} />
              <span>Ganas {formatoMoneda(precioComparar - costo)} {enCaja ? 'por caja' : 'por unidad'} · margen <b>{formatoPorcentaje(margen)}</b></span>
            </p>
          )}
          {editando && producto.presentaciones?.length > 0 && (
            <p className="producto-rapido__nota">
              <Icon nombre="info" tamano={14} /> Las cajas y su precio se cambian en Inventario, en el formulario completo del producto.
            </p>
          )}
        </section>
      </form>
    </Modal>
  );
}

export default ProductoRapidoModal;
