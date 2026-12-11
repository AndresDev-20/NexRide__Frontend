import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import Select from '../../../components/Select/Select';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import StatCard from '../../../components/StatCard/StatCard';
import Modal from '../../../components/Modal/Modal';
import LectorCodigo from '../../../components/LectorCodigo/LectorCodigo';
import SelectCategoria from '../components/SelectCategoria/SelectCategoria';
import EstadoStock from '../components/EstadoStock/EstadoStock';
import ProductoMiniatura from '../components/ProductoMiniatura/ProductoMiniatura';
import AjusteStockModal from '../components/AjusteStockModal/AjusteStockModal';
import { listarProductos, buscarPorCodigo, exportarProductos } from '../services/productos.service';
import { listarCategorias, listarMarcasParaSelect } from '../services/catalogos.service';
import { obtenerAlertas, obtenerValorizado } from '../services/inventario.service';
import { useListado } from '../../../hooks/useListado';
import { useLimitePlan } from '../../../hooks/useLimitePlan';
import AvisoPlan from '../../../components/AvisoPlan/AvisoPlan';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoPorcentaje } from '../../../utils/formatoMoneda';
import './ProductosPage.css';

const FILTROS_INICIALES = { q: '', categoriaId: '', marcaId: '', estado: '', orden: 'nombre', page: 1 };

/**
 * Listado de productos: resumen (stock bajo, agotados, valor del inventario), búsqueda por
 * nombre, referencia, código o moto compatible, filtros, tabla o tarjetas, ajustar stock,
 * escanear un código y exportar a Excel. Los botones se esconden según los permisos.
 */
function ProductosPage() {
  const navegar = useNavigate();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = {
    crear: tienePermiso(PERMISOS.PRODUCTOS_CREAR),
    editar: tienePermiso(PERMISOS.PRODUCTOS_EDITAR),
    ajustar: tienePermiso(PERMISOS.AJUSTES_CREAR),
    costos: tienePermiso(PERMISOS.PRODUCTOS_VER_COSTOS),
    importar: tienePermiso(PERMISOS.PRODUCTOS_IMPORTAR),
    exportar: tienePermiso(PERMISOS.PRODUCTOS_EXPORTAR),
    valorizado: tienePermiso(PERMISOS.VALORIZADO_VER)
  };

  // Se puede llegar ya filtrado desde el inicio: /inventario/productos?estado=agotados
  const [parametros] = useSearchParams();
  const [filtros, setFiltros] = useState(() => ({ ...FILTROS_INICIALES, estado: parametros.get('estado') || '' }));
  const [catalogos, setCatalogos] = useState({ categorias: [], marcas: [] });
  const [resumen, setResumen] = useState({ cargando: true, alertas: null, valorizado: null });
  const [ajuste, setAjuste] = useState({ abierto: false, producto: null, apertura: 0 });
  const [escaneando, setEscaneando] = useState(false);
  const [exportando, setExportando] = useState(false);

  const { datos, meta, cargando, error, recargar, reemplazar } = useListado(listarProductos, filtros);
  const limite = useLimitePlan('productos', datos);

  useEffect(() => {
    Promise.all([listarCategorias({ arbol: true }), listarMarcasParaSelect()])
      .then(([categorias, marcas]) => setCatalogos({ categorias, marcas }))
      .catch(() => {});
  }, []);

  // Resumen de arriba: se recarga cuando cambia el listado (por ejemplo después de un ajuste)
  useEffect(() => {
    let vigente = true;
    Promise.all([obtenerAlertas(1), puede.valorizado ? obtenerValorizado() : Promise.resolve(null)])
      .then(([alertas, valorizado]) => vigente && setResumen({ cargando: false, alertas, valorizado }))
      .catch(() => vigente && setResumen({ cargando: false, alertas: null, valorizado: null }));
    return () => {
      vigente = false;
    };
  }, [puede.valorizado, datos]);

  const filtrar = (cambios) => setFiltros((actual) => ({ ...actual, ...cambios, page: 1 }));
  const buscar = useCallback((q) => setFiltros((actual) => ({ ...actual, q, page: 1 })), []);

  const exportar = async () => {
    setExportando(true);
    try {
      await exportarProductos(filtros);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExportando(false);
    }
  };

  const abrirAjuste = (producto) => setAjuste({ abierto: true, producto, apertura: Date.now() });

  const columnas = [
    {
      clave: 'nombre',
      titulo: 'Producto',
      principal: true,
      render: (p) => (
        <span className="productos-page__producto">
          <ProductoMiniatura imagenUrl={p.imagenUrl} nombre={p.nombre} />
          <span className="productos-page__producto-texto">
            <span className="productos-page__nombre">{p.nombre}</span>
            <span className="productos-page__ref">{p.referencia}{p.marca ? ` · ${p.marca.nombre}` : ''}</span>
          </span>
        </span>
      )
    },
    { clave: 'codigoBarras', titulo: 'Código', ocultarEnMovil: true, soloMonitor: true, render: (p) => <code className="productos-page__codigo">{p.codigoBarras}</code> },
    { clave: 'categoria', titulo: 'Categoría', ocultarEnMovil: true, render: (p) => p.categoria?.nombre || <span className="productos-page__muted">—</span> },
    { clave: 'stock', titulo: 'Stock', render: (p) => <EstadoStock producto={p} /> },
    { clave: 'precioVenta', titulo: 'Precio', alinear: 'derecha', render: (p) => <strong className="tabular">{formatoMoneda(p.precioVenta)}</strong> },
    ...(puede.costos ? [
      { clave: 'costoPromedio', titulo: 'Costo', alinear: 'derecha', ocultarEnMovil: true, render: (p) => <span className="tabular productos-page__muted">{formatoMoneda(p.costoPromedio)}</span> },
      {
        clave: 'margen',
        titulo: 'Margen',
        alinear: 'derecha',
        ocultarEnMovil: true,
        soloMonitor: true,
        render: (p) => <span className={p.margen < 0 ? 'productos-page__margen--negativo tabular' : 'tabular'}>{formatoPorcentaje(p.margen)}</span>
      }
    ] : []),
    {
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (p) => (
        <span className="productos-page__acciones" onClick={(e) => e.stopPropagation()}>
          {puede.ajustar && (
            <Button variante="ghost" tamano="sm" icono="sliders" soloIcono title="Ajustar stock" aria-label={`Ajustar stock de ${p.nombre}`} onClick={() => abrirAjuste(p)} />
          )}
          {puede.editar && (
            <Button variante="ghost" tamano="sm" icono="edit" soloIcono title="Editar" aria-label={`Editar ${p.nombre}`} onClick={() => navegar(`/inventario/productos/${p.id}/editar`)} />
          )}
        </span>
      )
    }
  ];

  const { alertas, valorizado } = resumen;
  const hayFiltros = filtros.q || filtros.categoriaId || filtros.marcaId || filtros.estado;

  return (
    <div className="productos-page">
      <PageHeader
        titulo="Productos"
        descripcion="Repuestos del almacén, su stock y sus precios"
        acciones={(
          <>
            <Button variante="secondary" icono="scan" onClick={() => setEscaneando(true)}>Escanear</Button>
            {puede.exportar && <Button variante="secondary" icono="download" onClick={exportar} cargando={exportando}>Exportar</Button>}
            {puede.importar && <Button variante="secondary" icono="upload" onClick={() => navegar('/inventario/importar')}>Importar</Button>}
            {puede.crear && (
              <Button
                icono="plus"
                onClick={() => navegar('/inventario/productos/nuevo')}
                disabled={limite?.lleno}
                title={limite?.lleno ? 'Llegaste al tope de productos de tu plan' : undefined}
              >
                Nuevo producto
              </Button>
            )}
          </>
        )}
      />

      <AvisoPlan tipo="productos" limite={limite} />

      <section className="productos-page__resumen" aria-label="Resumen del inventario">
        <StatCard titulo={hayFiltros ? 'Resultados' : 'Productos'} valor={meta?.total ?? 0} icono="box" cargando={!meta} />
        <button type="button" className="productos-page__stat-boton" onClick={() => filtrar({ estado: 'stock_bajo' })}>
          <StatCard titulo="Stock bajo" valor={alertas?.bajos ?? 0} icono="alert-triangle" color="warning" cargando={resumen.cargando} />
        </button>
        <button type="button" className="productos-page__stat-boton" onClick={() => filtrar({ estado: 'agotados' })}>
          <StatCard titulo="Agotados" valor={alertas?.agotados ?? 0} icono="alert-circle" color="danger" cargando={resumen.cargando} />
        </button>
        {puede.valorizado && (
          <StatCard titulo="Inventario a costo" valor={valorizado?.totalCosto ?? 0} formato="moneda" icono="wallet" color="accent" cargando={resumen.cargando} />
        )}
      </section>

      <div className="productos-page__filtros">
        <SearchBar
          placeholder="Nombre, referencia, código o moto (ej: pastillas nkd 2020)"
          onBuscar={buscar}
          className="productos-page__buscador"
        />
        <SelectCategoria aria-label="Filtrar por categoría" arbol={catalogos.categorias} value={filtros.categoriaId} onChange={(e) => filtrar({ categoriaId: e.target.value })} />
        <Select
          aria-label="Filtrar por marca"
          value={filtros.marcaId}
          onChange={(e) => filtrar({ marcaId: e.target.value })}
          opciones={[{ valor: '', etiqueta: 'Todas las marcas' }, ...catalogos.marcas.map((m) => ({ valor: String(m.id), etiqueta: m.nombre }))]}
        />
        <Select
          aria-label="Ordenar"
          value={filtros.orden}
          onChange={(e) => filtrar({ orden: e.target.value })}
          opciones={[
            { valor: 'nombre', etiqueta: 'Orden: nombre' },
            { valor: 'stock', etiqueta: 'Orden: menos stock' },
            { valor: 'precio', etiqueta: 'Orden: precio' },
            { valor: 'recientes', etiqueta: 'Orden: más recientes' }
          ]}
        />
      </div>

      <SegmentedControl
        etiqueta="Estado"
        valor={filtros.estado}
        onCambiar={(estado) => filtrar({ estado })}
        opciones={[
          { valor: '', etiqueta: 'Todos' },
          { valor: 'activos', etiqueta: 'Activos' },
          { valor: 'stock_bajo', etiqueta: 'Stock bajo', contador: alertas?.bajos },
          { valor: 'agotados', etiqueta: 'Agotados', contador: alertas?.agotados },
          { valor: 'inactivos', etiqueta: 'Inactivos' }
        ]}
      />

      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={(p) => navegar(`/inventario/productos/${p.id}`)}
        vacio={hayFiltros
          ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ningún producto coincide con la búsqueda o los filtros' }
          : {
            icono: 'box',
            titulo: 'Aún no hay productos',
            descripcion: 'Crea el primero o impórtalos desde Excel',
            accion: puede.crear && <Button icono="plus" onClick={() => navegar('/inventario/productos/nuevo')}>Nuevo producto</Button>
          }}
      />

      <Pagination meta={meta} onCambiar={(page) => setFiltros((actual) => ({ ...actual, page }))} />

      {puede.importar && !cargando && datos.length === 0 && !hayFiltros && (
        <p className="productos-page__tip">
          ¿Tienes los productos en Excel? <Link to="/inventario/importar">Impórtalos todos de una vez</Link>.
        </p>
      )}

      <AjusteStockModal
        key={ajuste.apertura}
        abierto={ajuste.abierto}
        producto={ajuste.producto}
        onClose={() => setAjuste((a) => ({ ...a, abierto: false }))}
        onAjustado={({ stock }) => {
          reemplazar({ ...ajuste.producto, stock, estadoStock: stock === 0 ? 'agotado' : stock <= ajuste.producto.stockMinimo ? 'bajo' : 'disponible' });
          setAjuste((a) => ({ ...a, abierto: false }));
          recargar();
        }}
      />

      <Modal abierto={escaneando} onClose={() => setEscaneando(false)} titulo="Escanear producto" descripcion="Pasa el lector por el código de barras o escríbelo" tamano="sm">
        <LectorCodigo
          autoFocus
          onCodigo={async (codigo) => {
            const producto = await buscarPorCodigo(codigo);
            setEscaneando(false);
            navegar(`/inventario/productos/${producto.id}`);
          }}
        />
      </Modal>
    </div>
  );
}

export default ProductosPage;
