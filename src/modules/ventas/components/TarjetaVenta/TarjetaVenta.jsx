import { useId } from 'react';
import Icon from '../../../../components/Icon/Icon';
import { cx } from '../../../../utils/clases';
import './TarjetaVenta.css';

/**
 * Tarjeta del punto de venta, del pedido a caja y del cobro de pedidos: ícono, título, una línea
 * de ayuda y, si se pasa `contador`, la burbuja con el número de productos.
 *   <TarjetaVenta icono="cart" titulo="Venta" descripcion="Aún no hay productos." contador={0}>…</TarjetaVenta>
 */
function TarjetaVenta({ id, icono, titulo, descripcion, contador, acciones, className, children }) {
  const idTitulo = useId();
  return (
    <section id={id} className={cx('tarjeta-venta', className)} aria-labelledby={idTitulo}>
      <header className="tarjeta-venta__cabecera">
        <span className="tarjeta-venta__icono"><Icon nombre={icono} tamano={20} /></span>
        <div className="tarjeta-venta__textos">
          <h2 id={idTitulo} className="tarjeta-venta__titulo">{titulo}</h2>
          {descripcion && <p className="tarjeta-venta__descripcion">{descripcion}</p>}
        </div>
        {acciones}
        {contador !== undefined && (
          <span className={cx('tarjeta-venta__contador', contador > 0 && 'tarjeta-venta__contador--lleno')} key={contador}>{contador}</span>
        )}
      </header>
      {children}
    </section>
  );
}

export default TarjetaVenta;
