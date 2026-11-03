import Icon from '../Icon/Icon';
import './CheckExito.css';

/**
 * Pantalla breve de "¡Listo!" con un check que rebota, para confirmar una operación
 * importante (registrar una compra, y en la Fase 5 una venta).
 * Solo se muestra mientras `visible` es true; el padre decide cuándo ocultarla.
 */
function CheckExito({ visible, titulo, detalle }) {
  if (!visible) return null;

  return (
    <div className="check-exito" role="status" aria-live="assertive">
      <div className="check-exito__caja">
        <span className="check-exito__circulo">
          <Icon nombre="check" tamano={44} />
        </span>
        <strong className="check-exito__titulo">{titulo}</strong>
        {detalle && <span className="check-exito__detalle">{detalle}</span>}
      </div>
    </div>
  );
}

export default CheckExito;
