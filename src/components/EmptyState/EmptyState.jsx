import Icon from '../Icon/Icon';
import Button from '../Button/Button';
import { cx } from '../../utils/clases';
import './EmptyState.css';

/**
 * Mensaje cuando no hay datos o algo falló.
 *   <EmptyState titulo="No hay productos" descripcion="Crea el primero" accion={<Button>Nuevo</Button>} />
 *   <EmptyState variante="error" descripcion={error.message} onReintentar={recargar} />
 */
function EmptyState({
  icono,
  titulo,
  descripcion,
  accion,
  variante = 'vacio',
  onReintentar,
  compacto = false,
  className
}) {
  const esError = variante === 'error';

  return (
    <div className={cx('empty-state', esError && 'empty-state--error', compacto && 'empty-state--compact', className)}>
      <span className="empty-state__icon">
        <Icon nombre={icono || (esError ? 'alert-circle' : 'inbox')} tamano={compacto ? 24 : 32} />
      </span>
      <h3 className="empty-state__title">{titulo || (esError ? 'No se pudo cargar la información' : 'No hay nada por aquí')}</h3>
      {descripcion && <p className="empty-state__description">{descripcion}</p>}
      {(accion || onReintentar) && (
        <div className="empty-state__action">
          {accion}
          {onReintentar && (
            <Button variante="secondary" icono="refresh" onClick={onReintentar}>Reintentar</Button>
          )}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
