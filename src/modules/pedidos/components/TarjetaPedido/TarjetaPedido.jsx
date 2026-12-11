import Button from '../../../../components/Button/Button';
import Icon from '../../../../components/Icon/Icon';
import Avatar from '../../../../components/Avatar/Avatar';
import ProductoMiniatura from '../../../inventario/components/ProductoMiniatura/ProductoMiniatura';
import { calcularLinea } from '../../../ventas/utils/calculosVenta';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { formatearFechaHora, haceCuanto } from '../../../../utils/fechas';
import { etiquetaPresentacion } from '../../../inventario/utils/presentaciones';
import { cx } from '../../../../utils/clases';
import './TarjetaPedido.css';

// Cuántos productos se ven en la tarjeta; el resto se resume en "+N más"
const VISIBLES = 4;
// Un pedido de hace menos de 3 minutos sale marcado como "Nuevo"
const RECIENTE = 3 * 60 * 1000;

/**
 * Un pedido en la cola de la caja: número, hace cuánto, vendedor, cliente, sus productos, la
 * nota del vendedor y el total, con los botones Rechazar y Cobrar.
 * `ahora`: marca de tiempo para saber si es "Nuevo". `saliendo`: se encoge y desaparece (después de cobrarlo o rechazarlo).
 */
function TarjetaPedido({ pedido, ahora, indice = 0, saliendo, onCobrar, onRechazar }) {
  const detalles = pedido.detalles ?? [];
  // `ahora` lo da la página (la hora de la última actualización), para que el render sea puro
  const nuevo = Boolean(ahora) && ahora - new Date(pedido.createdAt).getTime() < RECIENTE;
  const lineas = detalles.map((d) => ({ ...d, calculo: calcularLinea(d) }));

  return (
    <article
      className={cx('tarjeta-pedido', nuevo && 'tarjeta-pedido--nuevo', saliendo && 'tarjeta-pedido--saliendo')}
      style={{ '--stagger-index': Math.min(indice, 12) }}
      aria-label={`Pedido ${pedido.numero}`}
    >
      <header className="tarjeta-pedido__cabecera">
        <span className="tarjeta-pedido__numero">
          <Icon nombre="receipt" tamano={16} />
          {pedido.numero}
        </span>
        {nuevo && <span className="tarjeta-pedido__nuevo">Nuevo</span>}
        <small className="tarjeta-pedido__hace" title={formatearFechaHora(pedido.createdAt)}>
          <Icon nombre="clock" tamano={14} /> {haceCuanto(pedido.createdAt)}
        </small>
      </header>

      <div className="tarjeta-pedido__personas">
        <div className="tarjeta-pedido__persona">
          <Avatar nombre={pedido.vendedor?.nombre ?? '?'} tamano="sm" />
          <span>
            <small>Vendedor</small>
            <strong>{pedido.vendedor?.nombre ?? '—'}</strong>
          </span>
        </div>
        <div className="tarjeta-pedido__persona">
          <span className={cx('tarjeta-pedido__cliente-icono', !pedido.cliente && 'tarjeta-pedido__cliente-icono--final')}>
            <Icon nombre={pedido.cliente ? 'user' : 'users'} tamano={16} />
          </span>
          <span>
            <small>Cliente</small>
            <strong>{pedido.cliente?.nombre ?? 'Consumidor final'}</strong>
          </span>
        </div>
      </div>

      <ul className="tarjeta-pedido__productos">
        {lineas.slice(0, VISIBLES).map((l) => (
          <li key={l.id}>
            <ProductoMiniatura imagenUrl={l.producto?.imagenUrl} nombre={l.producto?.nombre} />
            <span className="tarjeta-pedido__producto">
              <span className="tarjeta-pedido__producto-nombre">{l.producto?.nombre}</span>
              <small>
                {formatoNumero(l.cantidad)} × {l.presentacion ? etiquetaPresentacion(l.presentacion) : 'und.'}
                {l.calculo.descuento > 0 && <em> · − {formatoMoneda(l.calculo.descuento)}</em>}
              </small>
            </span>
            <strong className="tabular">{formatoMoneda(l.calculo.total)}</strong>
          </li>
        ))}
        {lineas.length > VISIBLES && (
          <li className="tarjeta-pedido__mas">+ {lineas.length - VISIBLES} producto(s) más</li>
        )}
      </ul>

      {pedido.observaciones && (
        <p className="tarjeta-pedido__nota">
          <Icon nombre="info" tamano={14} />
          <span>{pedido.observaciones}</span>
        </p>
      )}

      <footer className="tarjeta-pedido__pie">
        <div className="tarjeta-pedido__total">
          <small>{formatoNumero(pedido.lineas ?? lineas.length)} producto(s){pedido.descuento > 0 ? ` · descuento ${formatoMoneda(pedido.descuento)}` : ''}</small>
          <strong className="tabular">{formatoMoneda(pedido.total)}</strong>
        </div>
        <div className="tarjeta-pedido__botones">
          <Button variante="secondary" icono="close" onClick={() => onRechazar(pedido)} className="tarjeta-pedido__rechazar">Rechazar</Button>
          <Button icono="wallet" onClick={() => onCobrar(pedido)} className="tarjeta-pedido__cobrar">Cobrar</Button>
        </div>
      </footer>
    </article>
  );
}

export default TarjetaPedido;
