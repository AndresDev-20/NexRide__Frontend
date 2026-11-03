import Icon from '../Icon/Icon';
import { formatoNumero } from '../../utils/formatoMoneda';
import { cx } from '../../utils/clases';
import './Pagination.css';

// Números de página a mostrar, con '…' cuando son muchas: 1 … 4 5 6 … 20
const calcularPaginas = (actual, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const paginas = new Set([1, total, actual, actual - 1, actual + 1]);
  const ordenadas = [...paginas].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  return ordenadas.flatMap((p, i) => (i > 0 && p - ordenadas[i - 1] > 1 ? ['…', p] : [p]));
};

/**
 * Paginación. Recibe el `meta` que devuelve la API.
 *   <Pagination meta={meta} onCambiar={(page) => setPage(page)} />
 */
function Pagination({ meta, onCambiar, className }) {
  if (!meta || meta.total === 0) return null;

  const { page, limit, total, totalPages } = meta;
  const desde = (page - 1) * limit + 1;
  const hasta = Math.min(page * limit, total);

  return (
    <nav className={cx('pagination', className)} aria-label="Paginación">
      <p className="pagination__summary">
        Mostrando <strong>{formatoNumero(desde)}–{formatoNumero(hasta)}</strong> de <strong>{formatoNumero(total)}</strong>
      </p>

      {totalPages > 1 && (
        <div className="pagination__controls">
          <button
            type="button"
            className="pagination__button"
            onClick={() => onCambiar(page - 1)}
            disabled={page <= 1}
            aria-label="Página anterior"
          >
            <Icon nombre="chevron-left" tamano={18} />
          </button>

          <span className="pagination__current-mobile">Página {page} de {totalPages}</span>

          <ul className="pagination__pages">
            {calcularPaginas(page, totalPages).map((numero, i) => (
              <li key={`${numero}-${i}`}>
                {numero === '…' ? (
                  <span className="pagination__ellipsis">…</span>
                ) : (
                  <button
                    type="button"
                    className={cx('pagination__button', numero === page && 'pagination__button--active')}
                    onClick={() => onCambiar(numero)}
                    aria-current={numero === page ? 'page' : undefined}
                  >
                    {numero}
                  </button>
                )}
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="pagination__button"
            onClick={() => onCambiar(page + 1)}
            disabled={page >= totalPages}
            aria-label="Página siguiente"
          >
            <Icon nombre="chevron-right" tamano={18} />
          </button>
        </div>
      )}
    </nav>
  );
}

export default Pagination;
