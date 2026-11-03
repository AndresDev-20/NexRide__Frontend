import { Link } from 'react-router-dom';
import Card from '../../../../components/Card/Card';
import Badge from '../../../../components/Badge/Badge';
import Icon from '../../../../components/Icon/Icon';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './PanelAlertas.css';

/**
 * Lo que necesita atención: stock agotado o bajo (con los primeros productos), cuentas por
 * pagar vencidas o por vencer y lo que nos deben los clientes. Cada bloque sale solo si el rol
 * tiene el permiso (el backend no manda el bloque si no). Si todo está bien, lo dice.
 */
function PanelAlertas({ datos }) {
  const { stock, cuentasPorPagar: cxp, cuentasPorCobrar: cxc } = datos;
  if (!stock && !cxp && !cxc) return null;

  const totalStock = stock ? stock.agotados + stock.bajos : 0;
  const pendientes = totalStock + (cxp?.cuentasVencidas ?? 0) + (cxc?.vencidas ?? 0);

  return (
    <Card
      titulo="Atención"
      acciones={pendientes > 0 ? <Badge variante="danger" pulso>{pendientes}</Badge> : <Badge variante="success">Todo bien</Badge>}
      className="panel-alertas"
    >
      <div className="panel-alertas__bloques">
        {stock && (
          <section className="panel-alertas__bloque">
            <h4><Icon nombre="box" tamano={16} /> Inventario</h4>
            {totalStock === 0 ? (
              <p className="panel-alertas__ok"><Icon nombre="check-circle" tamano={16} /> Todo por encima del mínimo</p>
            ) : (
              <>
                <div className="panel-alertas__contadores">
                  <Link to="/inventario/productos?estado=agotados" className={cx('panel-alertas__contador', 'panel-alertas__contador--rojo')}>
                    <strong className="tabular">{formatoNumero(stock.agotados)}</strong> agotados
                  </Link>
                  <Link to="/inventario/productos?estado=stock_bajo" className={cx('panel-alertas__contador', 'panel-alertas__contador--ambar')}>
                    <strong className="tabular">{formatoNumero(stock.bajos)}</strong> stock bajo
                  </Link>
                </div>
                <ul className="panel-alertas__lista">
                  {stock.productos.map((p) => (
                    <li key={p.id}>
                      <Link to={`/inventario/productos/${p.id}`}>
                        <span>{p.nombre}</span>
                        <span className={cx('tabular', p.stock === 0 && 'panel-alertas__agotado')}>{formatoNumero(p.stock)} / {formatoNumero(p.stockMinimo)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}

        {cxp && (
          <section className="panel-alertas__bloque">
            <h4><Icon nombre="truck" tamano={16} /> Pagos a proveedores</h4>
            {cxp.cuentasAbiertas === 0 ? (
              <p className="panel-alertas__ok"><Icon nombre="check-circle" tamano={16} /> No se le debe a nadie</p>
            ) : (
              <div className="panel-alertas__contadores">
                <Link to="/compras/cuentas-por-pagar?vista=vencidas" className={cx('panel-alertas__contador', cxp.cuentasVencidas > 0 && 'panel-alertas__contador--rojo')}>
                  <strong className="tabular">{formatoMoneda(cxp.vencido)}</strong> vencido
                </Link>
                <Link to="/compras/cuentas-por-pagar?vista=por_vencer" className={cx('panel-alertas__contador', cxp.cuentasPorVencer > 0 && 'panel-alertas__contador--ambar')}>
                  <strong className="tabular">{formatoMoneda(cxp.porVencer)}</strong> vence en {cxp.diasPorVencer} días
                </Link>
              </div>
            )}
          </section>
        )}

        {cxc && (
          <section className="panel-alertas__bloque">
            <h4><Icon nombre="users" tamano={16} /> Nos deben</h4>
            {cxc.cuentas === 0 ? (
              <p className="panel-alertas__ok"><Icon nombre="check-circle" tamano={16} /> Nadie tiene saldo pendiente</p>
            ) : (
              <div className="panel-alertas__contadores">
                <span className="panel-alertas__contador">
                  <strong className="tabular">{formatoMoneda(cxc.saldo)}</strong> {formatoNumero(cxc.cuentas)} cuenta(s)
                </span>
                <span className={cx('panel-alertas__contador', cxc.vencidas > 0 && 'panel-alertas__contador--rojo')}>
                  <strong className="tabular">{formatoMoneda(cxc.vencido)}</strong> vencido
                </span>
              </div>
            )}
          </section>
        )}
      </div>
    </Card>
  );
}

export default PanelAlertas;
