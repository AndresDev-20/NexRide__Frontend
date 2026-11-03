import { cx } from '../../utils/clases';
import './Loader.css';

/**
 * Indicador de carga.
 *   <Loader />                          → spinner
 *   <Loader texto="Cargando ventas…" />
 *   <Loader pantallaCompleta />         → mientras carga una página entera
 * Tamaños: sm, md, lg.
 */
function Loader({ texto, tamano = 'md', pantallaCompleta = false, className }) {
  return (
    <div className={cx('loader', `loader--${tamano}`, pantallaCompleta && 'loader--fullscreen', className)} role="status">
      <span className="loader__ring" aria-hidden="true">
        <span className="loader__arc" />
      </span>
      {texto ? <p className="loader__text">{texto}</p> : <span className="visually-hidden">Cargando…</span>}
    </div>
  );
}

export default Loader;
