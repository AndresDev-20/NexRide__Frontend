import { cx } from '../../utils/clases';
import './Card.css';

/**
 * Contenedor con fondo y borde.
 *   <Card titulo="Datos del negocio" acciones={<Button tamano="sm">Editar</Button>}>...</Card>
 *   <Card interactiva onClick={...}>...</Card>   → se eleva al pasar el mouse
 */
function Card({ titulo, descripcion, acciones, pie, children, interactiva = false, sinPadding = false, className, ...resto }) {
  return (
    <section className={cx('card', interactiva && 'card--interactive', sinPadding && 'card--flush', className)} {...resto}>
      {(titulo || acciones) && (
        <header className="card__header">
          <div>
            {titulo && <h3 className="card__title">{titulo}</h3>}
            {descripcion && <p className="card__description">{descripcion}</p>}
          </div>
          {acciones && <div className="card__actions">{acciones}</div>}
        </header>
      )}
      <div className="card__body">{children}</div>
      {pie && <footer className="card__footer">{pie}</footer>}
    </section>
  );
}

export default Card;
