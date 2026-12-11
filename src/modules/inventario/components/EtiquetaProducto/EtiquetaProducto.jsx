import CodigoBarras from '../../../../components/CodigoBarras/CodigoBarras';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import { etiquetaPresentacion } from '../../utils/presentaciones';
import './EtiquetaProducto.css';

/**
 * Una etiqueta adhesiva con el código de barras del producto.
 * Tamaños en milímetros reales (para imprimir): 'pequena' = 50×25 mm, 'mediana' = 60×40 mm.
 * `mostrar` decide qué textos lleva: { nombre, referencia, precio }.
 * Con `presentacion` es la etiqueta de la caja: su código, su precio y "Caja x 20" en el nombre.
 */
function EtiquetaProducto({ producto, presentacion = null, tamano = 'pequena', mostrar = { nombre: true, referencia: false, precio: true } }) {
  const pequena = tamano === 'pequena';
  const codigo = presentacion?.codigoBarras ?? producto.codigoBarras;
  const precio = presentacion?.precioVenta ?? producto.precioVenta;
  return (
    <div className={cx('etiqueta', `etiqueta--${tamano}`)}>
      {mostrar.nombre && <p className="etiqueta__nombre">{producto.nombre}{presentacion && ` · ${etiquetaPresentacion(presentacion)}`}</p>}
      <CodigoBarras valor={codigo} alto={pequena ? 30 : 46} ancho={pequena ? 1.3 : 1.6} tamanoTexto={pequena ? 10 : 12} className="etiqueta__codigo" />
      {(mostrar.referencia || mostrar.precio) && (
        <p className="etiqueta__pie">
          {mostrar.referencia && <span>{producto.referencia}</span>}
          {mostrar.precio && <strong>{formatoMoneda(precio)}</strong>}
        </p>
      )}
    </div>
  );
}

export default EtiquetaProducto;
