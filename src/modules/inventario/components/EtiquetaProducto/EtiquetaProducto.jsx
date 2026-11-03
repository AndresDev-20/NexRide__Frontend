import CodigoBarras from '../../../../components/CodigoBarras/CodigoBarras';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './EtiquetaProducto.css';

/**
 * Una etiqueta adhesiva con el código de barras del producto.
 * Tamaños en milímetros reales (para imprimir): 'pequena' = 50×25 mm, 'mediana' = 60×40 mm.
 * `mostrar` decide qué textos lleva: { nombre, referencia, precio }.
 */
function EtiquetaProducto({ producto, tamano = 'pequena', mostrar = { nombre: true, referencia: false, precio: true } }) {
  const pequena = tamano === 'pequena';
  return (
    <div className={cx('etiqueta', `etiqueta--${tamano}`)}>
      {mostrar.nombre && <p className="etiqueta__nombre">{producto.nombre}</p>}
      <CodigoBarras valor={producto.codigoBarras} alto={pequena ? 30 : 46} ancho={pequena ? 1.3 : 1.6} tamanoTexto={pequena ? 10 : 12} className="etiqueta__codigo" />
      {(mostrar.referencia || mostrar.precio) && (
        <p className="etiqueta__pie">
          {mostrar.referencia && <span>{producto.referencia}</span>}
          {mostrar.precio && <strong>{formatoMoneda(producto.precioVenta)}</strong>}
        </p>
      )}
    </div>
  );
}

export default EtiquetaProducto;
