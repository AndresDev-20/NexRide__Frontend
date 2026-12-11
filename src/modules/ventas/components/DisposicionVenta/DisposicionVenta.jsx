import Icon from '../../../../components/Icon/Icon';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import './DisposicionVenta.css';

/**
 * Distribución del punto de venta, del pedido a caja y del cobro de pedidos:
 * - Laptop en adelante: `lateral` (buscar o la cola de pedidos) a la izquierda, fijo al bajar,
 *   y `children` (la venta) a la derecha.
 * - Celular y tablet: uno debajo del otro y, si se pasa `barra`, una barra fija abajo con el total
 *   ({ cantidad, total, onVer, accion }): tocar el total llama `onVer`; `accion` es el botón.
 */
function DisposicionVenta({ lateral, children, barra }) {
  return (
    <div className="disposicion-venta">
      <div className="disposicion-venta__lateral">{lateral}</div>
      <div className="disposicion-venta__principal">{children}</div>

      {barra && (
        <div className="disposicion-venta__barra">
          <button type="button" className="disposicion-venta__ver" onClick={barra.onVer}>
            <span className="disposicion-venta__ver-icono">
              <Icon nombre="cart" tamano={20} />
              {barra.cantidad > 0 && <span className="disposicion-venta__burbuja" key={barra.cantidad}>{barra.cantidad}</span>}
            </span>
            <span>Total</span>
            <strong className="tabular">{formatoMoneda(barra.total)}</strong>
          </button>
          {barra.accion}
        </div>
      )}
    </div>
  );
}

export default DisposicionVenta;
