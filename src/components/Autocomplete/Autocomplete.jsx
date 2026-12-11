import { useEffect, useId, useRef, useState } from 'react';
import FormField from '../FormField/FormField';
import Icon from '../Icon/Icon';
import Loader from '../Loader/Loader';
import { useDebounce } from '../../hooks/useDebounce';
import { cx } from '../../utils/clases';
import './Autocomplete.css';

/**
 * Campo de texto con sugerencias mientras se escribe.
 *   <Autocomplete
 *     etiqueta="Producto"
 *     valor={texto} onCambiarTexto={setTexto}
 *     buscar={(texto) => listarProductos({ q: texto, limit: 8 }).then((r) => r.datos)}
 *     claveOpcion={(p) => p.id}
 *     renderOpcion={(p) => <>{p.nombre} <small>{p.referencia}</small></>}
 *     onSeleccionar={(p) => …}
 *   />
 * Teclado: flechas para moverse, Enter para elegir, Esc para cerrar.
 * Con `minimo` caracteres o más empieza a buscar (por defecto 1).
 * `renderVacio(texto, cerrar)`: lo que se muestra si no hay resultados (por ejemplo, un botón
 * "Crear «texto»"). Sin él dice "Sin resultados".
 */
function Autocomplete({
  etiqueta,
  ayuda,
  error,
  requerido,
  valor,
  onCambiarTexto,
  buscar,
  renderOpcion,
  claveOpcion = (opcion, i) => i,
  onSeleccionar,
  renderVacio,
  placeholder,
  icono = 'search',
  minimo = 1,
  disabled,
  className,
  ...resto
}) {
  const id = useId();
  const contenedor = useRef(null);
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(-1);
  const consulta = useDebounce(valor.trim(), 250);
  // Resultado de la última búsqueda; mientras `consulta` no coincida, está cargando
  const [resultado, setResultado] = useState({ consulta: null, opciones: [] });

  useEffect(() => {
    if (consulta.length < minimo) return undefined;
    let vigente = true;
    buscar(consulta)
      .then((opciones) => vigente && setResultado({ consulta, opciones }))
      .catch(() => vigente && setResultado({ consulta, opciones: [] }));
    return () => {
      vigente = false;
    };
  }, [consulta, minimo, buscar]);

  // Cerrar al hacer clic afuera
  useEffect(() => {
    if (!abierto) return undefined;
    const alClic = (e) => {
      if (!contenedor.current?.contains(e.target)) setAbierto(false);
    };
    document.addEventListener('mousedown', alClic);
    return () => document.removeEventListener('mousedown', alClic);
  }, [abierto]);

  const suficiente = valor.trim().length >= minimo;
  const cargando = suficiente && resultado.consulta !== valor.trim();
  const opciones = suficiente && resultado.consulta === consulta ? resultado.opciones : [];
  const mostrar = abierto && suficiente;

  const elegir = (opcion) => {
    onSeleccionar(opcion);
    setAbierto(false);
    setActivo(-1);
  };

  const alPresionar = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setAbierto(true);
      setActivo((a) => Math.min(a + 1, opciones.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActivo((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter' && mostrar && opciones[activo]) {
      e.preventDefault();
      elegir(opciones[activo]);
    } else if (e.key === 'Escape') {
      setAbierto(false);
    }
  };

  return (
    <FormField id={id} etiqueta={etiqueta} ayuda={ayuda} error={error} requerido={requerido} disabled={disabled} className={className}>
      <div ref={contenedor} className="autocomplete">
        <Icon nombre={icono} tamano={18} className="autocomplete__icon" />
        <input
          id={id}
          className="field__control autocomplete__control"
          role="combobox"
          aria-expanded={mostrar}
          aria-controls={`${id}-lista`}
          aria-autocomplete="list"
          aria-activedescendant={mostrar && activo >= 0 ? `${id}-op-${activo}` : undefined}
          autoComplete="off"
          value={valor}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(e) => {
            onCambiarTexto(e.target.value);
            setAbierto(true);
            setActivo(-1);
          }}
          onFocus={() => setAbierto(true)}
          onKeyDown={alPresionar}
          {...resto}
        />
        {cargando && mostrar && <Loader tamano="sm" className="autocomplete__loader" />}

        {mostrar && !cargando && (
          <ul id={`${id}-lista`} role="listbox" className="autocomplete__list">
            {opciones.length === 0 ? (
              <li className="autocomplete__empty">
                {renderVacio ? renderVacio(valor.trim(), () => setAbierto(false)) : 'Sin resultados'}
              </li>
            ) : opciones.map((opcion, i) => (
              <li
                key={claveOpcion(opcion, i)}
                id={`${id}-op-${i}`}
                role="option"
                aria-selected={i === activo}
                className={cx('autocomplete__option', i === activo && 'autocomplete__option--active')}
                // mousedown en lugar de click: así no se pierde el foco antes de elegir
                onMouseDown={(e) => {
                  e.preventDefault();
                  elegir(opcion);
                }}
                onMouseEnter={() => setActivo(i)}
              >
                {renderOpcion(opcion)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </FormField>
  );
}

export default Autocomplete;
