import { useState } from 'react';
import Icon from '../../../../components/Icon/Icon';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import { calcularLinea, precioDe } from '../../utils/calculosVenta';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './LineaCarrito.css';

/**
 * Una línea del carrito: cantidad con +/− grandes, total de la línea y quitar.
 * Con `puedeDescuentos`, el lápiz abre el precio y el descuento de la línea.
 * Avisa si la cantidad pasa del stock disponible.
 */
function LineaCarrito({ linea, puedeDescuentos, onCambiar, onQuitar }) {
  const [editando, setEditando] = useState(false);
  const { producto, cantidad } = linea;
  const c = calcularLinea(linea);
  const precio = precioDe(linea);
  const precioCambiado = linea.precioUnitario !== null && linea.precioUnitario !== producto.precioVenta;

  const cambiarCantidad = (nueva) => onCambiar({ cantidad: Math.max(1, Math.min(100000, Number.parseInt(nueva, 10) || 1)) });

  return (
    <li className={cx('linea-carrito', (c.sinStock || c.descuentoInvalido) && 'linea-carrito--alerta')}>
      <div className="linea-carrito__fila">
        <span className="linea-carrito__producto">
          <span className="linea-carrito__nombre">{producto.nombre}</span>
          <span className="linea-carrito__detalle">
            <span className={cx('tabular', precioCambiado && 'linea-carrito__precio-cambiado')}>{formatoMoneda(precio)}</span>
            {precioCambiado && <s className="tabular">{formatoMoneda(producto.precioVenta)}</s>}
            {c.descuento > 0 && <span className="linea-carrito__desc">− {formatoMoneda(c.descuento)}</span>}
          </span>
        </span>
        <strong className="linea-carrito__total tabular">{formatoMoneda(c.total)}</strong>
      </div>

      <div className="linea-carrito__fila">
        <span className="linea-carrito__cantidad">
          <button type="button" onClick={() => cambiarCantidad(cantidad - 1)} disabled={cantidad <= 1} aria-label={`Quitar uno de ${producto.nombre}`}>
            <Icon nombre="minus" tamano={18} />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            value={cantidad}
            onChange={(e) => cambiarCantidad(e.target.value)}
            onFocus={(e) => e.target.select()}
            className="tabular"
            aria-label={`Cantidad de ${producto.nombre}`}
          />
          <button type="button" onClick={() => cambiarCantidad(cantidad + 1)} aria-label={`Agregar uno de ${producto.nombre}`}>
            <Icon nombre="plus" tamano={18} />
          </button>
        </span>
        <span className="linea-carrito__acciones">
          {puedeDescuentos && (
            <button type="button" className={cx('linea-carrito__icono', editando && 'linea-carrito__icono--activo')} onClick={() => setEditando((e) => !e)} aria-label={`Precio y descuento de ${producto.nombre}`} aria-expanded={editando}>
              <Icon nombre="tag" tamano={18} />
            </button>
          )}
          <button type="button" className="linea-carrito__icono linea-carrito__icono--quitar" onClick={onQuitar} aria-label={`Quitar ${producto.nombre} del carrito`}>
            <Icon nombre="trash" tamano={18} />
          </button>
        </span>
      </div>

      {c.sinStock && <p className="linea-carrito__aviso" role="alert">Solo hay {formatoNumero(producto.stock)} en stock</p>}
      {c.descuentoInvalido && <p className="linea-carrito__aviso" role="alert">El descuento supera el valor de la línea</p>}

      {editando && (
        <div className="linea-carrito__edicion">
          <MoneyInput
            etiqueta="Precio unitario"
            tamano="sm"
            value={precio}
            onChange={(valor) => onCambiar({ precioUnitario: valor === null || valor === producto.precioVenta ? null : valor })}
            ayuda={`Lista: ${formatoMoneda(producto.precioVenta)}`}
          />
          <MoneyInput etiqueta="Descuento (total)" tamano="sm" value={linea.descuento || null} onChange={(valor) => onCambiar({ descuento: valor ?? 0 })} />
        </div>
      )}
    </li>
  );
}

export default LineaCarrito;
