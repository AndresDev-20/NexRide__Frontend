import { useEffect, useId, useRef, useState } from 'react';
import Icon from '../../../../components/Icon/Icon';
import Loader from '../../../../components/Loader/Loader';
import Badge from '../../../../components/Badge/Badge';
import ProductoMiniatura from '../ProductoMiniatura/ProductoMiniatura';
import { useDebounce } from '../../../../hooks/useDebounce';
import { formatoNumero } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './BuscadorConteo.css';

const MINIMO = 2;

/**
 * Campo único para contar: sirve con el lector de código de barras y para buscar a mano.
 * - Mientras se escribe (2 letras o más) salen los productos que coinciden por nombre,
 *   referencia (SKU), código o ubicación. Se elige con clic o con las flechas + Enter.
 * - Enter sin haber elegido de la lista = es un código (así trabaja el lector: escribe rápido y
 *   termina con Enter) → `onCodigo(texto)`. Si falla, el campo tiembla y muestra el mensaje.
 * - `buscar(texto)` devuelve una promesa con los productos; `onSeleccionar(producto)` al elegir.
 */
function BuscadorConteo({ buscar, onCodigo, onSeleccionar, placeholder, autoFocus = false }) {
  const id = useId();
  const campo = useRef(null);
  const contenedor = useRef(null);
  const [texto, setTexto] = useState('');
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(-1);
  const [estado, setEstado] = useState({ tipo: 'idle', mensaje: '' });
  const consulta = useDebounce(texto.trim(), 250);
  const [resultado, setResultado] = useState({ consulta: null, opciones: [] });

  useEffect(() => {
    if (consulta.length < MINIMO) return undefined;
    let vigente = true;
    buscar(consulta)
      .then((opciones) => vigente && setResultado({ consulta, opciones }))
      .catch(() => vigente && setResultado({ consulta, opciones: [] }));
    return () => {
      vigente = false;
    };
  }, [consulta, buscar]);

  // Cerrar la lista al tocar afuera
  useEffect(() => {
    if (!abierto) return undefined;
    const alTocar = (e) => {
      if (!contenedor.current?.contains(e.target)) setAbierto(false);
    };
    document.addEventListener('mousedown', alTocar);
    return () => document.removeEventListener('mousedown', alTocar);
  }, [abierto]);

  const suficiente = texto.trim().length >= MINIMO;
  const cargando = suficiente && resultado.consulta !== texto.trim();
  const opciones = suficiente && resultado.consulta === consulta ? resultado.opciones : [];
  const mostrar = abierto && suficiente && estado.tipo !== 'buscando';

  const limpiar = () => {
    setTexto('');
    setAbierto(false);
    setActivo(-1);
    campo.current?.focus();
  };

  const elegir = (producto) => {
    setEstado({ tipo: 'ok', mensaje: '' });
    limpiar();
    onSeleccionar(producto);
  };

  const comoCodigo = async () => {
    const codigo = texto.trim();
    if (!codigo || estado.tipo === 'buscando') return;
    setAbierto(false);
    setEstado({ tipo: 'buscando', mensaje: '' });
    try {
      await onCodigo(codigo);
      setEstado({ tipo: 'ok', mensaje: '' });
      limpiar();
    } catch (error) {
      // Escribieron un nombre y presionaron Enter: se les muestra la lista para que elijan
      if (error.status === 404 && opciones.length) {
        setEstado({ tipo: 'error', mensaje: 'Elige el producto de la lista (o escanea su código).' });
        setAbierto(true);
        return;
      }
      // Con espacios no es un código: era un nombre que no está registrado
      const mensaje = error.status === 404 && /\s/.test(codigo)
        ? `Ningún producto coincide con «${codigo}». Revisa cómo está escrito.`
        : error.message || 'No se encontró el código';
      setEstado({ tipo: 'error', mensaje });
      campo.current?.select();
    }
  };

  const alPresionar = (e) => {
    if (e.key === 'ArrowDown' && opciones.length) {
      e.preventDefault();
      setAbierto(true);
      setActivo((a) => Math.min(a + 1, opciones.length - 1));
    } else if (e.key === 'ArrowUp' && opciones.length) {
      e.preventDefault();
      setActivo((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (mostrar && opciones[activo]) elegir(opciones[activo]);
      else comoCodigo();
    } else if (e.key === 'Escape') {
      setAbierto(false);
    }
  };

  return (
    <div ref={contenedor} className={cx('buscador-conteo', `buscador-conteo--${estado.tipo}`)}>
      <div key={estado.tipo === 'error' ? estado.mensaje : 'campo'} className="buscador-conteo__caja">
        <Icon nombre={estado.tipo === 'buscando' ? 'barcode' : 'search'} tamano={22} className="buscador-conteo__icono" />
        <input
          ref={campo}
          className="buscador-conteo__input"
          type="text"
          role="combobox"
          aria-expanded={mostrar}
          aria-controls={`${id}-lista`}
          aria-autocomplete="list"
          aria-activedescendant={mostrar && activo >= 0 ? `${id}-op-${activo}` : undefined}
          aria-label="Buscar producto por nombre, referencia o código"
          aria-invalid={estado.tipo === 'error' || undefined}
          autoComplete="off"
          autoFocus={autoFocus}
          value={texto}
          placeholder={placeholder}
          onChange={(e) => {
            setTexto(e.target.value);
            setAbierto(true);
            setActivo(-1);
            if (estado.tipo !== 'idle') setEstado({ tipo: 'idle', mensaje: '' });
          }}
          onFocus={() => setAbierto(true)}
          onKeyDown={alPresionar}
        />
        {cargando && abierto && <Loader tamano="sm" className="buscador-conteo__cargando" />}
        {texto && !cargando && (
          <button type="button" className="buscador-conteo__limpiar" onClick={limpiar} aria-label="Borrar la búsqueda">
            <Icon nombre="close" tamano={18} />
          </button>
        )}
        <span className="buscador-conteo__pulso" aria-hidden="true" />

        {mostrar && !cargando && (
          <ul id={`${id}-lista`} role="listbox" className="buscador-conteo__lista">
            {opciones.length === 0 ? (
              <li className="buscador-conteo__vacio">
                Ningún producto con «{texto.trim()}». Si es un código, presiona Enter.
              </li>
            ) : opciones.map((producto, i) => (
              <li
                key={producto.id}
                id={`${id}-op-${i}`}
                role="option"
                aria-selected={i === activo}
                className={cx('buscador-conteo__opcion', i === activo && 'buscador-conteo__opcion--activa')}
                style={{ '--stagger-index': i }}
                // mousedown: así el campo no pierde el foco antes de elegir
                onMouseDown={(e) => {
                  e.preventDefault();
                  elegir(producto);
                }}
                onMouseEnter={() => setActivo(i)}
              >
                <ProductoMiniatura imagenUrl={producto.imagenUrl} nombre={producto.nombre} />
                <span className="buscador-conteo__producto">
                  <strong>{producto.nombre}</strong>
                  <small>{producto.referencia}{producto.ubicacion && ` · ${producto.ubicacion}`}</small>
                </span>
                <span className="buscador-conteo__etiquetas">
                  {producto.enAlcance === false && !producto.contado && (
                    <Badge variante="warning">{producto.categoria ? `De ${producto.categoria}` : 'Otra categoría'}</Badge>
                  )}
                  {producto.contado
                    ? <Badge variante="primary" icono="check">{formatoNumero(producto.cantidad)}</Badge>
                    : <Badge variante="neutral">Sin contar</Badge>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {estado.tipo === 'error' && <p className="buscador-conteo__error" role="alert">{estado.mensaje}</p>}
    </div>
  );
}

export default BuscadorConteo;
