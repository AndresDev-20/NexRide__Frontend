import { Link } from 'react-router-dom';
import { formatoMoneda } from '../../utils/formatoMoneda';
import { cx } from '../../utils/clases';
import './RankingBarras.css';

/**
 * Ranking con barras horizontales que se llenan animadas (top productos, vendedores).
 *   <RankingBarras items={[{ id, titulo, subtitulo, valor, enlace?, avatar? }]} />
 * La barra es proporcional al mayor valor. `avatar` es un nodo opcional a la izquierda.
 */
function RankingBarras({ items, formatoValor = formatoMoneda }) {
  const maximo = Math.max(...items.map((i) => i.valor), 1);

  return (
    <ol className="ranking-barras">
      {items.map((item, indice) => {
        const contenido = (
          <>
            <span className={cx('ranking-barras__posicion', indice === 0 && 'ranking-barras__posicion--primero')}>{indice + 1}</span>
            {item.avatar}
            <span className="ranking-barras__cuerpo">
              <span className="ranking-barras__fila">
                <span className="ranking-barras__titulo">{item.titulo}</span>
                <strong className="ranking-barras__valor tabular">{formatoValor(item.valor)}</strong>
              </span>
              {item.subtitulo && <span className="ranking-barras__subtitulo">{item.subtitulo}</span>}
              <span className="ranking-barras__barra" aria-hidden="true">
                <span className="ranking-barras__relleno" style={{ '--proporcion': item.valor / maximo, '--stagger-index': indice }} />
              </span>
            </span>
          </>
        );
        return (
          <li key={item.id} className="ranking-barras__item cascade-item" style={{ '--stagger-index': indice }}>
            {item.enlace ? <Link to={item.enlace} className="ranking-barras__enlace">{contenido}</Link> : <div className="ranking-barras__enlace">{contenido}</div>}
          </li>
        );
      })}
    </ol>
  );
}

export default RankingBarras;
