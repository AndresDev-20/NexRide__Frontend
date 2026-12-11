import Icon from '../../../../components/Icon/Icon';
import LineaCarrito from '../LineaCarrito/LineaCarrito';
import { claveLinea, unidadesPorProducto } from '../../utils/calculosVenta';
import './CarritoLineas.css';

/**
 * Las líneas del carrito (de useCarrito) con cantidad, precio, descuento y quitar.
 * Sin productos muestra `textoVacio`. `puedeDescuentos` muestra el botón de precio y descuento.
 */
function CarritoLineas({ carrito, puedeDescuentos, textoVacio = 'Busca o escanea un producto para empezar.' }) {
  if (!carrito.lineas.length) {
    return (
      <div className="carrito-lineas__vacio">
        <span className="carrito-lineas__vacio-icono"><Icon nombre="cart" tamano={26} /></span>
        <p>{textoVacio}</p>
      </div>
    );
  }
  // Unidades de cada producto (sueltas + cajas), para avisar si pasan del stock
  const porProducto = unidadesPorProducto(carrito.lineas);
  return (
    <ul className="carrito-lineas">
      {carrito.lineas.map((linea) => (
        <LineaCarrito
          key={claveLinea(linea)}
          linea={linea}
          unidadesProducto={porProducto.get(linea.producto.id)}
          puedeDescuentos={puedeDescuentos}
          onCambiar={(cambios) => carrito.cambiar(claveLinea(linea), cambios)}
          onCambiarPresentacion={(presentacion) => carrito.cambiarPresentacion(claveLinea(linea), presentacion)}
          onQuitar={() => carrito.quitar(claveLinea(linea))}
        />
      ))}
    </ul>
  );
}

export default CarritoLineas;
