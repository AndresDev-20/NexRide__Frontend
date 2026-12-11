import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Autocomplete from '../../../components/Autocomplete/Autocomplete';
import LectorCodigo from '../../../components/LectorCodigo/LectorCodigo';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Checkbox from '../../../components/Checkbox/Checkbox';
import EmptyState from '../../../components/EmptyState/EmptyState';
import EtiquetaProducto from '../components/EtiquetaProducto/EtiquetaProducto';
import { listarProductos, buscarPorCodigo, obtenerProducto } from '../services/productos.service';
import { useToast } from '../../../hooks/useToast';
import { etiquetaPresentacion } from '../utils/presentaciones';
import './EtiquetasPage.css';

const MAX_COPIAS = 200;

/**
 * Etiquetas de código de barras para imprimir.
 * Se agregan productos (buscando o escaneando) con cuántas copias de cada uno; la hoja se ve
 * en vivo y al imprimir solo salen las etiquetas (ver @media print en EtiquetasPage.css).
 * Desde el detalle de un producto se llega con ?producto=ID y ya viene agregado.
 * Si el producto viene en caja con código propio, también se puede imprimir la etiqueta de la
 * caja (con su código y su precio). Escanear el código de una caja agrega la de la caja.
 */

// Cada etiqueta de la lista es un producto o una de sus cajas
const claveItem = (productoId, presentacion) => `${productoId}|${presentacion?.id ?? 'und'}`;
// Cajas a las que se les puede imprimir etiqueta: las que tienen código de barras
const cajasConCodigo = (producto) => (producto.presentaciones ?? []).filter((p) => p.codigoBarras);
function EtiquetasPage() {
  const toast = useToast();
  const [parametros] = useSearchParams();
  const [lista, setLista] = useState([]);
  const [texto, setTexto] = useState('');
  const [tamano, setTamano] = useState('pequena');
  const [mostrar, setMostrar] = useState({ nombre: true, referencia: false, precio: true });

  const agregar = useCallback((producto, presentacion = null, copias = 1) => {
    const clave = claveItem(producto.id, presentacion);
    setLista((actual) => {
      const existente = actual.find((item) => item.clave === clave);
      if (existente) {
        return actual.map((item) => (item.clave === clave ? { ...item, copias: Math.min(item.copias + copias, MAX_COPIAS) } : item));
      }
      return [...actual, { clave, producto, presentacion, copias }];
    });
  }, []);

  // Producto que viene del detalle (?producto=12)
  useEffect(() => {
    const id = parametros.get('producto');
    if (!id) return;
    obtenerProducto(id).then((p) => agregar(p)).catch(() => {});
  }, [parametros, agregar]);

  const buscarProductos = useCallback((q) => listarProductos({ q, limit: 8 }).then((r) => r.datos), []);
  const cambiarCopias = (clave, copias) => setLista((actual) => actual.map((item) => (
    item.clave === clave ? { ...item, copias: Math.max(1, Math.min(MAX_COPIAS, Number(copias) || 1)) } : item
  )));
  const quitar = (clave) => setLista((actual) => actual.filter((item) => item.clave !== clave));

  const etiquetas = lista.flatMap(({ clave, producto, presentacion, copias }) => Array.from({ length: copias }, (_, i) => ({ producto, presentacion, clave: `${clave}-${i}` })));

  return (
    <div className="etiquetas-page">
      <PageHeader
        titulo="Etiquetas de código de barras"
        descripcion="Escoge los productos, cuántas copias y el tamaño; luego imprime en tu impresora de etiquetas o en hoja carta"
        acciones={<Button icono="printer" onClick={() => window.print()} disabled={!etiquetas.length}>Imprimir {etiquetas.length ? `(${etiquetas.length})` : ''}</Button>}
      />

      <div className="etiquetas-page__layout">
        <Card titulo="Productos" className="etiquetas-page__panel">
          <div className="etiquetas-page__agregar">
            <LectorCodigo
              placeholder="Escanea un producto para agregarlo"
              onCodigo={async (codigo) => {
                const producto = await buscarPorCodigo(codigo);
                agregar(producto, producto.presentaciones?.find((p) => p.id === producto.presentacionId) ?? null);
                toast.exito(`${producto.nombre} agregado`, { duracion: 1500 });
              }}
            />
            <Autocomplete
              etiqueta="O búscalo"
              placeholder="Nombre, referencia o moto"
              valor={texto}
              onCambiarTexto={setTexto}
              buscar={buscarProductos}
              claveOpcion={(p) => p.id}
              renderOpcion={(p) => <>{p.nombre} <small>{p.referencia}</small></>}
              onSeleccionar={(p) => {
                agregar(p);
                setTexto('');
              }}
            />
          </div>

          {lista.length === 0 ? (
            <EmptyState compacto icono="tag" titulo="Sin productos" descripcion="Agrega productos para ver sus etiquetas" />
          ) : (
            <ul className="etiquetas-page__lista">
              {lista.map(({ clave, producto, presentacion, copias }) => {
                const faltantes = presentacion ? [] : cajasConCodigo(producto).filter((p) => !lista.some((i) => i.clave === claveItem(producto.id, p)));
                return (
                  <li key={clave} className="etiquetas-page__item">
                    <span className="etiquetas-page__item-texto">
                      <strong>{producto.nombre}</strong>
                      <small>{presentacion ? `${etiquetaPresentacion(presentacion)} · ${presentacion.codigoBarras}` : producto.referencia}</small>
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={MAX_COPIAS}
                      value={copias}
                      onChange={(e) => cambiarCopias(clave, e.target.value)}
                      className="etiquetas-page__copias"
                      aria-label={`Copias de ${producto.nombre}`}
                    />
                    <Button variante="ghost" tamano="sm" icono="trash" soloIcono aria-label={`Quitar ${producto.nombre}`} onClick={() => quitar(clave)} />
                    {faltantes.length > 0 && (
                      <span className="etiquetas-page__item-cajas">
                        {faltantes.map((p) => (
                          <Button key={p.id} variante="ghost" tamano="sm" icono="plus" onClick={() => agregar(producto, p)}>
                            Etiqueta de la {etiquetaPresentacion(p).toLowerCase()}
                          </Button>
                        ))}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="etiquetas-page__opciones">
            <SegmentedControl
              etiqueta="Tamaño"
              valor={tamano}
              onCambiar={setTamano}
              opciones={[{ valor: 'pequena', etiqueta: '50 × 25 mm' }, { valor: 'mediana', etiqueta: '60 × 40 mm' }]}
            />
            <div className="etiquetas-page__checks">
              <Checkbox etiqueta="Nombre" checked={mostrar.nombre} onChange={(e) => setMostrar((m) => ({ ...m, nombre: e.target.checked }))} />
              <Checkbox etiqueta="Referencia" checked={mostrar.referencia} onChange={(e) => setMostrar((m) => ({ ...m, referencia: e.target.checked }))} />
              <Checkbox etiqueta="Precio" checked={mostrar.precio} onChange={(e) => setMostrar((m) => ({ ...m, precio: e.target.checked }))} />
            </div>
          </div>
        </Card>

        <section className="etiquetas-page__vista" aria-label="Vista previa de impresión">
          <p className="etiquetas-page__vista-titulo">Vista previa · {etiquetas.length} etiqueta(s)</p>
          <div className="etiquetas-hoja">
            {etiquetas.map(({ producto, presentacion, clave }) => (
              <EtiquetaProducto key={clave} producto={producto} presentacion={presentacion} tamano={tamano} mostrar={mostrar} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default EtiquetasPage;
