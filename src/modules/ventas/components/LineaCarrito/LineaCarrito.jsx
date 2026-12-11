import { useState } from 'react';
import Icon from '../../../../components/Icon/Icon';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import { calcularLinea, precioDe, precioListaDe, unidadesDe } from '../../utils/calculosVenta';
import { cantidadDe, desgloseStock, etiquetaPresentacion, nombreDe } from '../../../inventario/utils/presentaciones';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './LineaCarrito.css';

/**
 * Una línea del carrito: cantidad con +/− grandes, total de la línea y quitar.
 * Con `puedeDescuentos`, el lápiz abre el precio y el descuento de la línea.
 * Si el producto viene en caja, se escoge si la línea es suelta o por caja.
 * Avisa si las unidades del producto en todo el carrito (`unidadesProducto`) pasan del stock.
 * La cantidad va en la forma escogida (cajas o sueltas). Debajo se ve cuánto hay disponible en esa
 * forma ("19 cajas + 97 sueltas") y, si no alcanza, cuántas se pueden llevar como máximo.
 */
function LineaCarrito({ linea, unidadesProducto, puedeDescuentos, onCambiar, onCambiarPresentacion, onQuitar }) {
  const [editando, setEditando] = useState(false);
  const { producto, cantidad, presentacion } = linea;
  const c = calcularLinea(linea, unidadesProducto);
  const precio = precioDe(linea);
  const precioLista = precioListaDe(linea);
  const precioCambiado = linea.precioUnitario !== null && linea.precioUnitario !== precioLista;
  const presentaciones = producto.presentaciones ?? [];
  const opciones = [
    ...(producto.vendePorUnidad !== false || !presentacion ? [{ valor: 'und', etiqueta: 'Suelta' }] : []),
    ...presentaciones.map((p) => ({ valor: String(p.id), etiqueta: etiquetaPresentacion(p) }))
  ];

  const cambiarCantidad = (nueva) => onCambiar({ cantidad: Math.max(1, Math.min(100000, Number.parseInt(nueva, 10) || 1)) });

  // Lo que queda para esta línea: el stock menos lo que se llevan las otras líneas del mismo producto
  const factor = presentacion?.unidades ?? 1;
  const unidadesLinea = unidadesDe(linea);
  const disponible = Math.max(0, producto.stock - ((unidadesProducto ?? unidadesLinea) - unidadesLinea));
  const maximo = Math.floor(disponible / factor);
  const enCajas = presentacion ? desgloseStock(disponible, [], presentacion) : null;
  const llevasTexto = presentacion ? cantidadDe(cantidad, presentacion) : `${formatoNumero(cantidad)} und`;
  const maximoTexto = presentacion ? cantidadDe(maximo, presentacion) : `${formatoNumero(maximo)} und`;

  return (
    <li className={cx('linea-carrito', (c.sinStock || c.descuentoInvalido) && 'linea-carrito--alerta')}>
      <div className="linea-carrito__fila">
        <span className="linea-carrito__producto">
          <span className="linea-carrito__nombre">{producto.nombre}</span>
          <span className="linea-carrito__detalle">
            {presentacion && <span className="linea-carrito__presentacion">{etiquetaPresentacion(presentacion)}</span>}
            <span className={cx('tabular', precioCambiado && 'linea-carrito__precio-cambiado')}>{formatoMoneda(precio)}</span>
            {precioCambiado && <s className="tabular">{formatoMoneda(precioLista)}</s>}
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
          <button type="button" onClick={() => cambiarCantidad(cantidad + 1)} disabled={cantidad >= maximo} aria-label={`Agregar uno de ${producto.nombre}`}>
            <Icon nombre="plus" tamano={18} />
          </button>
        </span>
        <span className="linea-carrito__unidad">
          {presentacion ? nombreDe(cantidad, presentacion) : 'und'}
          {presentacion && <small className="tabular">= {formatoNumero(unidadesLinea)} und</small>}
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

      {presentaciones.length > 0 && opciones.length > 1 && (
        <SegmentedControl
          tamano="sm"
          etiqueta="Vender como"
          opciones={opciones}
          valor={presentacion ? String(presentacion.id) : 'und'}
          onCambiar={(valor) => onCambiarPresentacion(valor === 'und' ? null : presentaciones.find((p) => String(p.id) === valor))}
          className="linea-carrito__como"
        />
      )}

      {c.sinStock ? (
        <div className="linea-carrito__aviso" role="alert">
          <p>
            <Icon nombre="alert-triangle" tamano={14} />
            {maximo > 0
              ? <> No alcanza: llevas <strong>{llevasTexto}</strong> y solo alcanzan <strong>{maximoTexto}</strong>{presentacion ? ` (hay ${formatoNumero(disponible)} und = ${enCajas})` : ''}.</>
              : <> No alcanza ni para {presentacion ? `una ${presentacion.nombre.toLowerCase()}` : 'una unidad'}: quedan {formatoNumero(disponible)} und.</>}
          </p>
          {maximo > 0 && (
            <button type="button" className="linea-carrito__ajustar" onClick={() => cambiarCantidad(maximo)}>
              Dejar {maximoTexto}
            </button>
          )}
        </div>
      ) : (
        <p className="linea-carrito__disponible">
          <Icon nombre="layers" tamano={13} />
          Disponible: {presentacion ? <><strong>{enCajas}</strong> <span className="tabular">({formatoNumero(disponible)} und)</span></> : <strong className="tabular">{formatoNumero(disponible)} und</strong>}
          {!presentacion && presentaciones.length > 0 && desgloseStock(disponible, presentaciones) && <span> · {desgloseStock(disponible, presentaciones)}</span>}
        </p>
      )}
      {c.descuentoInvalido && <p className="linea-carrito__aviso" role="alert">El descuento supera el valor de la línea</p>}

      {editando && (
        <div className="linea-carrito__edicion">
          <MoneyInput
            etiqueta={presentacion ? `Precio de la ${presentacion.nombre.toLowerCase()}` : 'Precio unitario'}
            tamano="sm"
            value={precio}
            onChange={(valor) => onCambiar({ precioUnitario: valor === null || valor === precioLista ? null : valor })}
            ayuda={`Lista: ${formatoMoneda(precioLista)}`}
          />
          <MoneyInput etiqueta="Descuento (total)" tamano="sm" value={linea.descuento || null} onChange={(valor) => onCambiar({ descuento: valor ?? 0 })} />
        </div>
      )}
    </li>
  );
}

export default LineaCarrito;
