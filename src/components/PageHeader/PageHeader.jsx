import { Link } from 'react-router-dom';
import Icon from '../Icon/Icon';
import './PageHeader.css';

/**
 * Encabezado de cada página.
 *   <PageHeader titulo="Productos" descripcion="Inventario del almacén"
 *               volverA="/inventario" acciones={<Button icono="plus">Nuevo</Button>} />
 */
function PageHeader({ titulo, descripcion, acciones, volverA }) {
  return (
    <header className="page-header">
      <div className="page-header__text">
        {volverA && (
          <Link to={volverA} className="page-header__back">
            <Icon nombre="arrow-left" tamano={16} />
            Volver
          </Link>
        )}
        <h1 className="page-header__title">{titulo}</h1>
        {descripcion && <p className="page-header__description">{descripcion}</p>}
      </div>
      {acciones && <div className="page-header__actions">{acciones}</div>}
    </header>
  );
}

export default PageHeader;
