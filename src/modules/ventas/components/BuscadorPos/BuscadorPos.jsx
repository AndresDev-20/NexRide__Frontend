import { useEffect, useState } from 'react';
import Icon from '../../../../components/Icon/Icon';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import ProductoMiniatura from '../../../inventario/components/ProductoMiniatura/ProductoMiniatura';
import { listarProductos, buscarPorCodigo } from '../../../inventario/services/productos.service';
import { useDebounce } from '../../../../hooks/useDebounce';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './BuscadorPos.css';

// Parece un código de barras o una referencia (sin espacios): primero se busca exacto
const pareceCodigo = (texto) => /^[A-Za-z0-9-]{4,30}$/.test(texto);

/**
 * Buscador del punto de venta: un solo campo grande para el lector de código de barras y para
 * buscar escribiendo (nombre, referencia o moto).
 * - Enter: si es un código, agrega ese producto; si no, agrega el primer resultado.
 * - Los resultados salen como tarjetas grandes (cómodas en tablet); agotados, deshabilitados.
 * - `ref` permite enfocar el campo desde afuera (atajo F2).
 */
function BuscadorPos({ ref, onAgregar, cantidadEnCarrito }) {
  const [texto, setTexto] = useState('');
  const [error, setError] = useState(null);
  const [resultado, setResultado] = useState({ clave: '', productos: [] });
  const busqueda = useDebounce(texto.trim(), 250);

  useEffect(() => {
    if (busqueda.length < 2) return undefined;
    let vigente = true;
    listarProductos({ q: busqueda, estado: 'activos', limit: 12 })
      .then(({ datos }) => vigente && setResultado({ clave: busqueda, productos: datos }))
      .catch(() => vigente && setResultado({ clave: busqueda, productos: [] }));
    return () => {
      vigente = false;
    };
  }, [busqueda]);

  const hayBusqueda = busqueda.length >= 2;
  const cargando = hayBusqueda && resultado.clave !== busqueda;
  const productos = hayBusqueda && !cargando ? resultado.productos : [];

  const agregar = (producto) => {
    if (producto.stock - (cantidadEnCarrito(producto.id) || 0) <= 0) {
      setError(`${producto.nombre} está agotado`);
      return;
    }
    onAgregar(producto);
    setTexto('');
    setError(null);
  };

  const alPresionar = async (evento) => {
    if (evento.key === 'Escape') {
      setTexto('');
      setError(null);
      return;
    }
    if (evento.key !== 'Enter') return;
    evento.preventDefault();
    const valor = texto.trim();
    if (!valor) return;
    if (pareceCodigo(valor)) {
      try {
        agregar(await buscarPorCodigo(valor));
        return;
      } catch {
        // No es un código exacto: se intenta con los resultados de la búsqueda
      }
    }
    if (productos.length === 1 || (productos.length && resultado.clave === valor)) agregar(productos[0]);
    else setError(productos.length ? 'Escoge el producto en la lista' : `No hay productos con "${valor}"`);
  };

  return (
    <div className="buscador-pos">
      <div key={error ?? 'ok'} className={cx('buscador-pos__campo', error && 'buscador-pos__campo--error')}>
        <Icon nombre="barcode" tamano={26} className="buscador-pos__icono" />
        <input
          ref={ref}
          type="search"
          className="buscador-pos__input"
          placeholder="Escanea o busca un producto"
          value={texto}
          onChange={(e) => { setTexto(e.target.value); setError(null); }}
          onKeyDown={alPresionar}
          autoFocus
          autoComplete="off"
          aria-label="Buscar producto o escanear código"
          aria-describedby="buscador-pos-ayuda"
        />
        <kbd className="buscador-pos__tecla">F2</kbd>
      </div>
      <p id="buscador-pos-ayuda" className={cx('buscador-pos__ayuda', error && 'buscador-pos__ayuda--error')} role={error ? 'alert' : undefined}>
        {error ?? 'Enter agrega el producto · Esc limpia'}
      </p>

      {cargando && (
        <div className="buscador-pos__resultados">{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} forma="rectangulo" alto="5.5rem" />)}</div>
      )}

      {productos.length > 0 && (
        <ul className="buscador-pos__resultados" aria-label="Resultados">
          {productos.map((p, i) => {
            const disponible = p.stock - (cantidadEnCarrito(p.id) || 0);
            return (
              <li key={p.id} className="cascade-item" style={{ '--stagger-index': i }}>
                <button type="button" className={cx('buscador-pos__producto', disponible <= 0 && 'buscador-pos__producto--agotado')} onClick={() => agregar(p)} disabled={disponible <= 0}>
                  <ProductoMiniatura imagenUrl={p.imagenUrl} nombre={p.nombre} />
                  <span className="buscador-pos__info">
                    <span className="buscador-pos__nombre">{p.nombre}</span>
                    <span className="buscador-pos__ref">{p.referencia}{p.marca ? ` · ${p.marca.nombre}` : ''}</span>
                    <span className="buscador-pos__pie">
                      <strong className="tabular">{formatoMoneda(p.precioVenta)}</strong>
                      <span className={cx('buscador-pos__stock', disponible <= p.stockMinimo && 'buscador-pos__stock--bajo')}>
                        {disponible <= 0 ? 'Agotado' : `${formatoNumero(disponible)} disp.`}
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {hayBusqueda && !cargando && productos.length === 0 && (
        <p className="buscador-pos__vacio"><Icon nombre="search" tamano={18} /> Sin resultados para "{busqueda}"</p>
      )}
    </div>
  );
}

export default BuscadorPos;
