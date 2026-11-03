import { useEffect, useRef, useState } from 'react';
import Icon from '../Icon/Icon';
import { useDebounce } from '../../hooks/useDebounce';
import { cx } from '../../utils/clases';
import './SearchBar.css';

/**
 * Buscador con espera (debounce): avisa a `onBuscar` cuando el usuario deja de escribir.
 *   <SearchBar placeholder="Buscar por nombre, referencia o código" onBuscar={setQ} />
 * Tamaño lg para el punto de venta.
 */
function SearchBar({
  valorInicial = '',
  onBuscar,
  placeholder = 'Buscar…',
  espera = 400,
  tamano = 'md',
  autoFocus = false,
  className,
  ...resto
}) {
  const [texto, setTexto] = useState(valorInicial);
  const diferido = useDebounce(texto, espera);
  const ultimoEnviado = useRef(valorInicial);
  const campo = useRef(null);

  useEffect(() => {
    const limpio = diferido.trim();
    if (limpio === ultimoEnviado.current) return;
    ultimoEnviado.current = limpio;
    onBuscar?.(limpio);
  }, [diferido, onBuscar]);

  const limpiar = () => {
    setTexto('');
    campo.current?.focus();
  };

  return (
    <div className={cx('search-bar', `search-bar--${tamano}`, className)} role="search">
      <Icon nombre="search" tamano={tamano === 'lg' ? 22 : 18} className="search-bar__icon" />
      <input
        ref={campo}
        type="search"
        className="search-bar__input"
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        onKeyDown={(evento) => {
          if (evento.key === 'Escape' && texto) {
            evento.stopPropagation();
            limpiar();
          }
        }}
        placeholder={placeholder}
        autoFocus={autoFocus}
        aria-label={placeholder}
        {...resto}
      />
      {texto && (
        <button type="button" className="search-bar__clear" onClick={limpiar} aria-label="Limpiar búsqueda">
          <Icon nombre="close" tamano={16} />
        </button>
      )}
    </div>
  );
}

export default SearchBar;
