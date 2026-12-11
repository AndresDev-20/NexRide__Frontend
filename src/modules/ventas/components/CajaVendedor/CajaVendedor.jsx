import { Link } from 'react-router-dom';
import Icon from '../../../../components/Icon/Icon';
import { cx } from '../../../../utils/clases';
import './CajaVendedor.css';

/**
 * Tarjeta de arriba del punto de venta y del cobro de pedidos: la caja (abierta o cerrada, con
 * "Abrir caja" si `puedeAbrirCaja`) y el vendedor ({ nombre, ayuda }) a cuyo nombre queda la venta.
 * Sin `caja` (pedido a caja) solo muestra el vendedor. `children` va al final (avisos).
 */
function CajaVendedor({ caja, puedeAbrirCaja, vendedor, children }) {
  return (
    <section className={cx('caja-vendedor', !caja && 'caja-vendedor--solo-vendedor')} aria-label={caja ? 'Caja y vendedor' : 'Vendedor'}>
      <span className="caja-vendedor__icono"><Icon nombre={caja ? 'wallet' : 'user'} tamano={22} /></span>
      {caja && (
        <div className="caja-vendedor__dato">
          <span className="caja-vendedor__etiqueta">Caja</span>
          <span className={cx('caja-vendedor__valor', !caja.cargando && (caja.abierta ? 'caja-vendedor__valor--abierta' : 'caja-vendedor__valor--cerrada'))}>
            {caja.cargando ? 'Consultando…' : caja.abierta ? (
              <><span className="caja-vendedor__punto" />{caja.nombre || 'Caja'} · abierta</>
            ) : (
              <><Icon nombre="lock" tamano={16} />Caja cerrada</>
            )}
            {!caja.cargando && !caja.abierta && puedeAbrirCaja && <Link to="/caja" className="caja-vendedor__abrir">Abrir caja</Link>}
          </span>
          <small className="caja-vendedor__ayuda">{caja.abierta ? 'El efectivo entra a esta caja.' : 'Sin caja abierta no se recibe efectivo.'}</small>
        </div>
      )}
      <div className="caja-vendedor__dato">
        <span className="caja-vendedor__etiqueta">Vendedor</span>
        <span className="caja-vendedor__valor"><Icon nombre="user" tamano={16} />{vendedor.nombre}</span>
        <small className="caja-vendedor__ayuda">{vendedor.ayuda}</small>
      </div>
      {children}
    </section>
  );
}

export default CajaVendedor;
