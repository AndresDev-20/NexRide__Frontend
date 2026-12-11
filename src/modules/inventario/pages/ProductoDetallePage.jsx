import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import BotonHistorial from '../../administracion/components/BotonHistorial/BotonHistorial';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Icon from '../../../components/Icon/Icon';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import Pagination from '../../../components/Pagination/Pagination';
import CodigoBarras from '../../../components/CodigoBarras/CodigoBarras';
import ProductoMiniatura from '../components/ProductoMiniatura/ProductoMiniatura';
import EstadoStock from '../components/EstadoStock/EstadoStock';
import AjusteStockModal from '../components/AjusteStockModal/AjusteStockModal';
import KardexTabla from '../components/KardexTabla/KardexTabla';
import GraficaStock from '../components/GraficaStock/GraficaStock';
import { obtenerProducto, cambiarEstadoProducto, eliminarProducto } from '../services/productos.service';
import { listarMovimientos } from '../services/inventario.service';
import { desgloseStock, etiquetaPresentacion } from '../utils/presentaciones';
import { useListado } from '../../../hooks/useListado';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero, formatoPorcentaje } from '../../../utils/formatoMoneda';
import { UNIDADES } from '../services/inventario.service';
import './ProductoDetallePage.css';

// Texto de años de una compatibilidad: "2018–2023", "2018 en adelante", "hasta 2020"
const textoAnios = ({ anioDesde, anioHasta }) => {
  if (anioDesde && anioHasta) return anioDesde === anioHasta ? `${anioDesde}` : `${anioDesde}–${anioHasta}`;
  if (anioDesde) return `${anioDesde} en adelante`;
  if (anioHasta) return `hasta ${anioHasta}`;
  return 'todos los años';
};

/**
 * Detalle de un producto: foto, código de barras, precios (costo y margen con permiso),
 * stock con botón de ajuste, compatibilidades, gráfica de stock y kardex del producto.
 */
function ProductoDetallePage() {
  const { id } = useParams();
  const navegar = useNavigate();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = {
    editar: tienePermiso(PERMISOS.PRODUCTOS_EDITAR),
    eliminar: tienePermiso(PERMISOS.PRODUCTOS_ELIMINAR),
    ajustar: tienePermiso(PERMISOS.AJUSTES_CREAR),
    movimientos: tienePermiso(PERMISOS.MOVIMIENTOS_VER),
    etiquetas: tienePermiso(PERMISOS.ETIQUETAS_IMPRIMIR)
  };

  const [carga, setCarga] = useState({ cargando: true, producto: null, error: null });
  const [version, setVersion] = useState(0);
  const [ajuste, setAjuste] = useState({ abierto: false, apertura: 0 });
  const [confirmar, setConfirmar] = useState(null);
  const [procesando, setProcesando] = useState(false);
  const [paginaKardex, setPaginaKardex] = useState(1);

  useEffect(() => {
    let vigente = true;
    obtenerProducto(id)
      .then((producto) => vigente && setCarga({ cargando: false, producto, error: null }))
      .catch((error) => vigente && setCarga({ cargando: false, producto: null, error }));
    return () => {
      vigente = false;
    };
  }, [id, version]);

  // Kardex del producto (si tiene permiso); también alimenta la gráfica
  const servicioKardex = useCallback(
    (filtros) => (puede.movimientos ? listarMovimientos(filtros) : Promise.resolve({ datos: [], meta: null })),
    [puede.movimientos]
  );
  const kardex = useListado(servicioKardex, { productoId: id, page: paginaKardex, limit: 10 });
  const grafica = useListado(servicioKardex, { productoId: id, limit: 100 });

  // Después de un ajuste se recargan el producto, el kardex y la gráfica
  const recargar = () => {
    setVersion((v) => v + 1);
    kardex.recargar();
    grafica.recargar();
  };
  const { cargando, producto, error } = carga;

  const cambiarEstado = async () => {
    setProcesando(true);
    try {
      const actualizado = await cambiarEstadoProducto(id, !producto.activo);
      setCarga((c) => ({ ...c, producto: actualizado }));
      toast.exito(actualizado.activo ? 'Producto activado' : 'Producto desactivado: ya no aparecerá para vender');
      setConfirmar(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(false);
    }
  };

  const eliminar = async () => {
    setProcesando(true);
    try {
      await eliminarProducto(id);
      toast.exito(`${producto.nombre} eliminado`);
      navegar('/inventario/productos', { replace: true });
    } catch (err) {
      toast.error(err.message);
      setProcesando(false);
      setConfirmar(null);
    }
  };

  if (error) {
    return (
      <div className="producto-detalle">
        <PageHeader titulo="Producto" volverA="/inventario/productos" />
        <EmptyState variante="error" titulo={error.status === 404 ? 'Este producto no existe' : undefined} descripcion={error.message} onReintentar={error.status === 404 ? undefined : recargar} />
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="producto-detalle">
        <Skeleton ancho="40%" alto="2rem" />
        <Skeleton forma="rectangulo" alto="12rem" />
        <Skeleton forma="rectangulo" alto="16rem" />
      </div>
    );
  }

  const puedeVerCostos = producto.costoPromedio !== undefined;

  return (
    <div className="producto-detalle">
      <PageHeader
        titulo={producto.nombre}
        descripcion={`Ref. ${producto.referencia}${producto.marca ? ` · ${producto.marca.nombre}` : ''}${producto.categoria ? ` · ${producto.categoria.nombre}` : ''}`}
        volverA="/inventario/productos"
        acciones={(
          <>
            {puede.etiquetas && (
              <Button variante="secondary" icono="printer" onClick={() => navegar(`/inventario/etiquetas?producto=${producto.id}`)}>Etiqueta</Button>
            )}
            <BotonHistorial entidad="productos" id={producto.id} />
            {puede.editar && <Button variante="secondary" icono="edit" onClick={() => navegar(`/inventario/productos/${id}/editar`)}>Editar</Button>}
            {puede.ajustar && <Button icono="sliders" onClick={() => setAjuste({ abierto: true, apertura: Date.now() })}>Ajustar stock</Button>}
          </>
        )}
      />

      <section className="producto-detalle__hero">
        <ProductoMiniatura imagenUrl={producto.imagenUrl} nombre={producto.nombre} tamano="lg" />
        <div className="producto-detalle__hero-info">
          <div className="producto-detalle__badges">
            <EstadoStock producto={producto} soloInsignia />
            <Badge variante="neutral" icono="box">{UNIDADES[producto.unidad]}</Badge>
            {producto.ubicacion && <Badge variante="info" icono="folder">{producto.ubicacion}</Badge>}
          </div>
          {producto.descripcion && <p className="producto-detalle__descripcion">{producto.descripcion}</p>}
          <CodigoBarras valor={producto.codigoBarras} alto={44} ancho={1.6} />
        </div>
      </section>

      <div className="producto-detalle__grid">
        <Card titulo="Precio" className="producto-detalle__card">
          <dl className="producto-detalle__datos">
            <div><dt>{producto.presentaciones?.length ? 'Precio por unidad' : 'Precio de venta'}</dt><dd className="producto-detalle__precio tabular">{formatoMoneda(producto.precioVenta)}</dd></div>
            <div><dt>IVA</dt><dd className="tabular">{formatoPorcentaje(producto.iva)}</dd></div>
            {puedeVerCostos && (
              <>
                <div><dt>Costo promedio</dt><dd className="tabular">{formatoMoneda(producto.costoPromedio)}</dd></div>
                <div>
                  <dt>Margen</dt>
                  <dd className={producto.margen < 0 ? 'producto-detalle__negativo tabular' : 'producto-detalle__positivo tabular'}>
                    {formatoPorcentaje(producto.margen)} · {formatoMoneda(producto.precioVenta - producto.costoPromedio)} por unidad
                  </dd>
                </div>
              </>
            )}
          </dl>
        </Card>

        <Card titulo="Stock" className="producto-detalle__card">
          <div className="producto-detalle__stock">
            <strong className="producto-detalle__stock-numero tabular">{formatoNumero(producto.stock)}</strong>
            <span>{UNIDADES[producto.unidad]?.toLowerCase()}(s) disponibles</span>
          </div>
          {desgloseStock(producto.stock, producto.presentaciones) && (
            <p className="producto-detalle__desglose"><Icon nombre="layers" tamano={16} /> {desgloseStock(producto.stock, producto.presentaciones)}</p>
          )}
          <dl className="producto-detalle__datos">
            <div><dt>Stock mínimo</dt><dd className="tabular">{formatoNumero(producto.stockMinimo)}</dd></div>
            {puedeVerCostos && <div><dt>Valor en inventario</dt><dd className="tabular">{formatoMoneda(producto.stock * producto.costoPromedio)}</dd></div>}
          </dl>
        </Card>

        {producto.presentaciones?.length > 0 && (
          <Card
            titulo="Cajas y paquetes"
            descripcion={producto.vendePorUnidad === false ? 'Solo se vende completa, no suelta' : 'También se vende suelto'}
            className="producto-detalle__card"
          >
            <ul className="producto-detalle__cajas">
              {producto.presentaciones.map((p) => (
                <li key={p.id} className="producto-detalle__caja">
                  <div>
                    <strong>{etiquetaPresentacion(p)}</strong>
                    {p.codigoBarras && <small>Código {p.codigoBarras}</small>}
                  </div>
                  <div className="producto-detalle__caja-precio">
                    <span className="tabular">{formatoMoneda(p.precioVenta)}</span>
                    <small className="tabular">{formatoMoneda(p.precioVenta / p.unidades)} c/u</small>
                    {puedeVerCostos && p.margen !== null && p.margen !== undefined && (
                      <small className={p.margen < 0 ? 'producto-detalle__negativo tabular' : 'producto-detalle__positivo tabular'}>
                        Margen {formatoPorcentaje(p.margen)}
                      </small>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card titulo="Motos compatibles" className="producto-detalle__card producto-detalle__compat">
          {producto.compatibilidades.length === 0 ? (
            <p className="producto-detalle__muted">Sin compatibilidades registradas{puede.editar ? ': agrégalas al editar el producto.' : '.'}</p>
          ) : (
            <ul className="producto-detalle__motos">
              {producto.compatibilidades.map((c) => (
                <li key={c.id} className="producto-detalle__moto">
                  <Icon nombre="motorcycle" tamano={18} />
                  <span><strong>{c.marcaMoto}</strong> {c.modelo}</span>
                  <small>{textoAnios(c)}</small>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {puede.movimientos && (
        <>
          <Card titulo="Evolución del stock" descripcion="Según los últimos movimientos">
            <GraficaStock movimientos={grafica.datos} />
          </Card>

          <section className="producto-detalle__kardex">
            <h2 className="producto-detalle__subtitulo">Movimientos (kardex)</h2>
            <KardexTabla movimientos={kardex.datos} cargando={kardex.cargando} error={kardex.error} onReintentar={kardex.recargar} />
            <Pagination meta={kardex.meta} onCambiar={setPaginaKardex} />
          </section>
        </>
      )}

      {(puede.editar || puede.eliminar) && (
        <Card titulo="Zona de cuidado" className="producto-detalle__peligro">
          <div className="producto-detalle__acciones-peligro">
            {puede.editar && (
              <Button variante="secondary" icono={producto.activo ? 'eye-off' : 'eye'} onClick={() => setConfirmar(producto.activo ? 'desactivar' : 'activar')}>
                {producto.activo ? 'Desactivar' : 'Activar'}
              </Button>
            )}
            {puede.eliminar && (
              <Button variante="danger" icono="trash" onClick={() => setConfirmar('eliminar')}>Eliminar</Button>
            )}
          </div>
        </Card>
      )}

      <AjusteStockModal
        key={ajuste.apertura}
        abierto={ajuste.abierto}
        producto={producto}
        onClose={() => setAjuste((a) => ({ ...a, abierto: false }))}
        onAjustado={() => {
          setAjuste((a) => ({ ...a, abierto: false }));
          recargar();
        }}
      />

      <ConfirmDialog
        abierto={confirmar === 'activar' || confirmar === 'desactivar'}
        variante="warning"
        titulo={confirmar === 'desactivar' ? '¿Desactivar este producto?' : '¿Activar este producto?'}
        mensaje={confirmar === 'desactivar'
          ? 'No aparecerá en el punto de venta, pero conserva su stock y su historial.'
          : 'Volverá a aparecer en el punto de venta.'}
        textoConfirmar={confirmar === 'desactivar' ? 'Sí, desactivar' : 'Sí, activar'}
        cargando={procesando}
        onConfirm={cambiarEstado}
        onCancel={() => setConfirmar(null)}
      />

      <ConfirmDialog
        abierto={confirmar === 'eliminar'}
        titulo={`¿Eliminar ${producto.nombre}?`}
        mensaje={producto.stock > 0
          ? `Tiene ${formatoNumero(producto.stock)} en stock: no se puede eliminar. Haz primero un ajuste de salida, o mejor desactívalo.`
          : 'Ya no aparecerá en el inventario, pero sigue en el historial de ventas y compras. Su referencia y código no se podrán reutilizar.'}
        textoConfirmar="Sí, eliminar"
        cargando={procesando}
        onConfirm={producto.stock > 0 ? () => setConfirmar(null) : eliminar}
        onCancel={() => setConfirmar(null)}
      />
    </div>
  );
}

export default ProductoDetallePage;
