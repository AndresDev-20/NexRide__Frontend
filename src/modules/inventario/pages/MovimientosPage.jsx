import { useCallback, useState } from 'react';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Select from '../../../components/Select/Select';
import Input from '../../../components/Input/Input';
import Button from '../../../components/Button/Button';
import Autocomplete from '../../../components/Autocomplete/Autocomplete';
import Pagination from '../../../components/Pagination/Pagination';
import KardexTabla from '../components/KardexTabla/KardexTabla';
import { listarMovimientos, TIPOS_MOVIMIENTO } from '../services/inventario.service';
import { listarProductos } from '../services/productos.service';
import { useListado } from '../../../hooks/useListado';
import './MovimientosPage.css';

const FILTROS_INICIALES = { productoId: '', tipo: '', desde: '', hasta: '', page: 1 };

/**
 * Kardex general: todas las entradas y salidas de inventario, con filtros por producto,
 * tipo de movimiento y rango de fechas.
 */
function MovimientosPage() {
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [textoProducto, setTextoProducto] = useState('');
  const { datos, meta, cargando, error, recargar } = useListado(listarMovimientos, filtros);

  const filtrar = (cambios) => setFiltros((actual) => ({ ...actual, ...cambios, page: 1 }));
  const buscarProductos = useCallback((texto) => listarProductos({ q: texto, limit: 8 }).then((r) => r.datos), []);
  const hayFiltros = filtros.productoId || filtros.tipo || filtros.desde || filtros.hasta;

  return (
    <div className="movimientos-page">
      <PageHeader titulo="Movimientos de inventario" descripcion="Cada entrada y salida de stock, con quién la hizo y por qué" />

      <div className="movimientos-page__filtros">
        <Autocomplete
          etiqueta="Producto"
          placeholder="Busca por nombre o referencia"
          valor={textoProducto}
          onCambiarTexto={(texto) => {
            setTextoProducto(texto);
            if (!texto) filtrar({ productoId: '' });
          }}
          buscar={buscarProductos}
          claveOpcion={(p) => p.id}
          renderOpcion={(p) => <>{p.nombre} <small>{p.referencia}</small></>}
          onSeleccionar={(p) => {
            setTextoProducto(p.nombre);
            filtrar({ productoId: p.id });
          }}
          className="movimientos-page__producto"
        />
        <Select
          etiqueta="Tipo"
          value={filtros.tipo}
          onChange={(e) => filtrar({ tipo: e.target.value })}
          opciones={[{ valor: '', etiqueta: 'Todos' }, ...Object.entries(TIPOS_MOVIMIENTO).map(([valor, etiqueta]) => ({ valor, etiqueta }))]}
        />
        <Input etiqueta="Desde" type="date" value={filtros.desde} max={filtros.hasta || undefined} onChange={(e) => filtrar({ desde: e.target.value })} />
        <Input etiqueta="Hasta" type="date" value={filtros.hasta} min={filtros.desde || undefined} onChange={(e) => filtrar({ hasta: e.target.value })} />
        {hayFiltros && (
          <Button variante="ghost" icono="close" onClick={() => {
            setFiltros(FILTROS_INICIALES);
            setTextoProducto('');
          }} className="movimientos-page__limpiar">
            Limpiar filtros
          </Button>
        )}
      </div>

      <KardexTabla
        movimientos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        mostrarProducto
        vacio={hayFiltros
          ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'No hay movimientos con esos filtros' }
          : { icono: 'history', titulo: 'Aún no hay movimientos', descripcion: 'Aparecen al crear productos con stock, hacer ajustes, compras o ventas' }}
      />

      <Pagination meta={meta} onCambiar={(page) => setFiltros((actual) => ({ ...actual, page }))} />
    </div>
  );
}

export default MovimientosPage;
