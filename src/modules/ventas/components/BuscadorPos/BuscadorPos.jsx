import { useEffect, useState } from 'react';
import Icon from '../../../../components/Icon/Icon';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import ProductoMiniatura from '../../../inventario/components/ProductoMiniatura/ProductoMiniatura';
import { listarProductos, buscarPorCodigo } from '../../../inventario/services/productos.service';
import { useDebounce } from '../../../../hooks/useDebounce';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import { cantidadDe, desgloseStock, etiquetaPresentacion } from '../../../inventario/utils/presentaciones';
import './BuscadorPos.css';

// Parece un código de barras o una referencia (sin espacios): primero se busca exacto
const pareceCodigo = (texto) => /^[A-Za-z0-9-]{4,30}$/.test(texto);

/**
 * "Buscar o escanear" del punto de venta: un solo campo grande para el lector de código de barras
 * y para buscar escribiendo (nombre, referencia o moto).
 * - Sin búsqueda muestra "Listo para vender".
 * - Enter: si es un código, agrega ese producto; si no, agrega el único resultado.
 * - Los resultados salen como filas grandes con foto, precio y stock (cómodas en tablet);
 *   tocar una fila la agrega. Los agotados salen apagados.
 * - Si el producto viene en caja, la fila trae un botón por opción ("Suelta", "Caja x 20")
 *   con su precio. Escanear el código de la caja agrega la caja.
 * - `ref` permite enfocar el campo desde afuera (atajo F2). `textoF8`: qué hace F8 (Cobrar o Enviar).
 */
function BuscadorPos({ ref, onAgregar, unidadesEnCarrito, textoF8 = 'Cobrar' }) {
  const [texto, setTexto] = useState('');
  const [error, setError] = useState(null);
  const [resultado, setResultado] = useState({ clave: '', productos: [] });
  const busqueda = useDebounce(texto.trim(), 250);

  useEffect(() => {
    if (busqueda.length < 2) return undefined;
    let vigente = true;
    listarProductos({ q: busqueda, estado: 'activos', limit: 15 })
      .then(({ datos }) => vigente && setResultado({ clave: busqueda, productos: datos }))
      .catch(() => vigente && setResultado({ clave: busqueda, productos: [] }));
    return () => {
      vigente = false;
    };
  }, [busqueda]);

  const hayBusqueda = busqueda.length >= 2;
  const cargando = hayBusqueda && resultado.clave !== busqueda;
  const productos = hayBusqueda && !cargando ? resultado.productos : [];

  const limpiar = () => {
    setTexto('');
    setError(null);
  };

  // Sin presentación escogida: suelto si se vende suelto; si no, su primera caja
  const agregar = (producto, presentacion = producto.vendePorUnidad === false ? producto.presentaciones?.[0] : null) => {
    const disponible = producto.stock - (unidadesEnCarrito(producto.id) || 0);
    if (disponible <= 0) {
      setError(`${producto.nombre} está agotado`);
      return;
    }
    if (presentacion && disponible < presentacion.unidades) {
      setError(`No alcanza para una ${etiquetaPresentacion(presentacion).toLowerCase()}: quedan ${formatoNumero(disponible)} unidades`);
      return;
    }
    onAgregar(producto, presentacion ?? null);
    limpiar();
  };

  const alPresionar = async (evento) => {
    if (evento.key === 'Escape') {
      limpiar();
      return;
    }
    if (evento.key !== 'Enter') return;
    evento.preventDefault();
    const valor = texto.trim();
    if (!valor) return;
    if (pareceCodigo(valor)) {
      try {
        const encontrado = await buscarPorCodigo(valor);
        // Si se escaneó el código de la caja, entra la caja
        const caja = encontrado.presentaciones?.find((p) => p.id === encontrado.presentacionId);
        if (caja) agregar(encontrado, caja);
        else agregar(encontrado);
        return;
      } catch {
        // No es un código exacto: se intenta con los resultados de la búsqueda
      }
    }
    if (productos.length === 1 || (productos.length && resultado.clave === valor)) agregar(productos[0]);
    else setError(productos.length ? 'Escoge el producto en la lista' : `No hay productos con "${valor}"`);
  };

  // Stock que queda y su color
  const stockDe = (p) => {
    const disponible = p.stock - (unidadesEnCarrito(p.id) || 0);
    return {
      disponible,
      clase: cx('buscador-pos__stock', disponible <= 0 && 'buscador-pos__stock--agotado', disponible > 0 && disponible <= p.stockMinimo && 'buscador-pos__stock--bajo'),
      texto: disponible <= 0 ? 'Agotado' : `${formatoNumero(disponible)} und disp.`,
      // Con cajas: "19 cajas + 97 sueltas"
      desglose: disponible > 0 ? desgloseStock(disponible, p.presentaciones) : null
    };
  };

  return (
    <div className="buscador-pos">
      <div key={error ?? 'ok'} className={cx('buscador-pos__campo', error && 'buscador-pos__campo--error')}>
        <Icon nombre="barcode" tamano={22} className="buscador-pos__icono" />
        <input
          ref={ref}
          type="search"
          className="buscador-pos__input"
          placeholder="Nombre, referencia, código de barras o moto y Enter"
          value={texto}
          onChange={(e) => { setTexto(e.target.value); setError(null); }}
          onKeyDown={alPresionar}
          autoFocus
          autoComplete="off"
          aria-label="Buscar producto o escanear código"
          aria-describedby="buscador-pos-ayuda"
        />
        {texto ? (
          <button type="button" className="buscador-pos__limpiar" onClick={() => { limpiar(); ref?.current?.focus(); }} aria-label="Limpiar búsqueda">
            <Icon nombre="close" tamano={18} />
          </button>
        ) : (
          <kbd className="buscador-pos__tecla">F2</kbd>
        )}
      </div>
      {error && <p id="buscador-pos-ayuda" className="buscador-pos__error" role="alert">{error}</p>}

      {!hayBusqueda && (
        <div className="buscador-pos__listo">
          <span className="buscador-pos__listo-icono"><Icon nombre="barcode" tamano={30} /></span>
          <p className="buscador-pos__listo-titulo">Listo para vender</p>
          <p className="buscador-pos__listo-texto">Escribe para buscar o escanea el código de barras con el lector.</p>
          <ul className="buscador-pos__atajos">
            <li><kbd>F2</kbd> Buscar</li>
            <li><kbd>F4</kbd> Cliente</li>
            <li><kbd>F8</kbd> {textoF8}</li>
            <li><kbd>Supr</kbd> Quitar el último</li>
          </ul>
        </div>
      )}

      {cargando && (
        <div className="buscador-pos__resultados" aria-busy="true">
          {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} forma="rectangulo" alto="4.5rem" />)}
        </div>
      )}

      {productos.length > 0 && (
        <ul className="buscador-pos__resultados" aria-label="Resultados">
          {productos.map((p, i) => {
            const stock = stockDe(p);
            const info = (
              <>
                <ProductoMiniatura imagenUrl={p.imagenUrl} nombre={p.nombre} tamano="md" />
                <span className="buscador-pos__info">
                  <span className="buscador-pos__nombre">{p.nombre}</span>
                  <span className="buscador-pos__ref">{p.referencia}{p.marca ? ` · ${p.marca.nombre}` : ''}</span>
                  <span className={stock.clase}>
                    {stock.texto}
                    {stock.desglose && <span className="buscador-pos__desglose"> · {stock.desglose}</span>}
                  </span>
                </span>
              </>
            );

            if (p.presentaciones?.length) {
              return (
                <li key={p.id} className="cascade-item" style={{ '--stagger-index': i }}>
                  <div className={cx('buscador-pos__producto', 'buscador-pos__producto--opciones', stock.disponible <= 0 && 'buscador-pos__producto--agotado')}>
                    {info}
                    <span className="buscador-pos__opciones">
                      {p.vendePorUnidad !== false && (
                        <button type="button" className="buscador-pos__opcion" onClick={() => agregar(p, null)} disabled={stock.disponible <= 0}>
                          <span>Suelta</span>
                          <strong className="tabular">{formatoMoneda(p.precioVenta)}</strong>
                        </button>
                      )}
                      {p.presentaciones.map((caja) => (
                        <button key={caja.id} type="button" className="buscador-pos__opcion" onClick={() => agregar(p, caja)} disabled={stock.disponible < caja.unidades}>
                          <span>{etiquetaPresentacion(caja)}</span>
                          <strong className="tabular">{formatoMoneda(caja.precioVenta)}</strong>
                          <small className="buscador-pos__opcion-stock tabular">{cantidadDe(Math.max(0, Math.floor(stock.disponible / caja.unidades)), caja)} disp.</small>
                        </button>
                      ))}
                    </span>
                  </div>
                </li>
              );
            }
            return (
              <li key={p.id} className="cascade-item" style={{ '--stagger-index': i }}>
                <button type="button" className={cx('buscador-pos__producto', stock.disponible <= 0 && 'buscador-pos__producto--agotado')} onClick={() => agregar(p)} disabled={stock.disponible <= 0}>
                  {info}
                  <strong className="buscador-pos__precio tabular">{formatoMoneda(p.precioVenta)}</strong>
                  <span className="buscador-pos__agregar" aria-hidden="true"><Icon nombre="plus" tamano={18} /></span>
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
