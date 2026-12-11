import { useState } from 'react';
import EncabezadoInicio from '../EncabezadoInicio/EncabezadoInicio';
import TarjetaKpi from '../TarjetaKpi/TarjetaKpi';
import TarjetaOperacion from '../TarjetaOperacion/TarjetaOperacion';
import GraficaVentasGanancia from '../GraficaVentasGanancia/GraficaVentasGanancia';
import DonaVentas from '../DonaVentas/DonaVentas';
import RankingVendedores from '../RankingVendedores/RankingVendedores';
import TopProductos from '../TopProductos/TopProductos';
import UltimasVentas from '../UltimasVentas/UltimasVentas';
import PrimerosPasos from '../PrimerosPasos/PrimerosPasos';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import { useDashboard } from '../../hooks/useDashboard';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { formatearHora } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import { textoComparacion } from '../../utils/periodo';
import './TableroDashboard.css';

const plural = (n, uno, varios) => `${formatoNumero(n)} ${n === 1 ? uno : varios}`;

/**
 * El dashboard del inicio (solo se monta con dashboard.ver, así los datos se piden solo entonces):
 * 1. Encabezado con el selector de periodo (hoy, ayer, 7 días, 30 días, 12 meses, un día o un mes).
 * 2. Seis indicadores con su variación contra el periodo anterior y minigráfica: ventas totales,
 *    ventas registradas, ticket promedio, ganancia (o fiado sin permiso de costos), cartera por
 *    cobrar y stock bajo. Los dos últimos son "fotos de ahora", no dependen del periodo.
 * 3. La operación de ahora: caja, pedidos por cobrar, pagos a proveedores vencidos y gastos.
 * 4. Gráfica de ventas y ganancia, dona por categoría o medio de pago, ranking de vendedores,
 *    lo más vendido y las últimas ventas.
 * Cada bloque sale solo si el rol tiene el permiso (el backend no lo manda si no).
 * Se actualiza solo cada minuto y al volver a la pestaña (useDashboard).
 */
function TableroDashboard({ puedeConfigurar }) {
  const [filtro, setFiltro] = useState({ periodo: 'hoy' });
  const { datos, error, cargando, actualizando, actualizado, recargar } = useDashboard(filtro);

  if (error && !datos) {
    return (
      <>
        <EncabezadoInicio filtro={filtro} onFiltro={setFiltro} actualizando={actualizando} onActualizar={recargar} />
        <EmptyState variante="error" descripcion={error.message} onReintentar={recargar} />
      </>
    );
  }

  const p = datos?.periodo;
  const a = p?.actual ?? {};
  const v = p?.variaciones ?? {};
  const comparacion = textoComparacion(p?.clave === 'dia' && p.incluyeHoy ? 'hoy' : p?.clave);
  const serie = p?.serie ?? [];
  const conGanancia = a.ganancia !== undefined;
  const { caja, pedidos, stock, cuentasPorPagar: cxp, cuentasPorCobrar: cxc, gastos } = datos ?? {};

  // Las 4 primeras dependen del periodo; cartera y stock son de este momento
  const kpis = [
    {
      clave: 'total',
      titulo: 'Ventas totales',
      valor: a.total,
      formato: 'moneda',
      icono: 'chart',
      tono: 'primary',
      variacion: v.total,
      detalle: a.anuladas ? `${p.titulo} · ${formatoMoneda(a.anulado)} anulado` : `${p?.titulo ?? ''} · ${comparacion}`,
      serie: serie.map((x) => x.total),
      enlace: '/ventas'
    },
    {
      clave: 'ventas',
      titulo: 'Ventas registradas',
      valor: a.ventas,
      icono: 'receipt',
      tono: 'accent',
      variacion: v.ventas,
      detalle: a.fiado ? `${formatoMoneda(a.fiado)} fiado en ${plural(a.ventasFiadas, 'venta', 'ventas')}` : comparacion,
      serie: serie.map((x) => x.ventas)
    },
    {
      clave: 'ticket',
      titulo: 'Ticket promedio',
      valor: a.ticketPromedio,
      formato: 'moneda',
      icono: 'tag',
      tono: 'success',
      variacion: v.ticketPromedio,
      detalle: 'Lo que se vende en promedio por venta',
      serie: serie.map((x) => (x.ventas ? x.total / x.ventas : x.ventas))
    },
    conGanancia
      ? {
        clave: 'ganancia',
        titulo: 'Ganancia',
        valor: a.ganancia,
        formato: 'moneda',
        icono: 'trending-up',
        tono: a.ganancia < 0 ? 'danger' : 'warning',
        variacion: v.ganancia,
        detalle: datos?.alcance === 'negocio' ? `Descontados ${formatoMoneda(a.costo)} de costo y ${formatoMoneda(a.gastos)} de gastos` : `Descontado ${formatoMoneda(a.costo)} de costo`,
        serie: serie.map((x) => x.utilidad)
      }
      : {
        clave: 'fiado',
        titulo: 'Vendido fiado',
        valor: a.fiado,
        formato: 'moneda',
        icono: 'credit-card',
        tono: 'warning',
        variacion: v.fiado,
        detalle: plural(a.ventasFiadas ?? 0, 'venta a crédito', 'ventas a crédito')
      },
    cxc && {
      clave: 'cartera',
      titulo: 'Cartera por cobrar',
      valor: cxc.saldo,
      formato: 'moneda',
      icono: 'wallet',
      tono: cxc.vencido > 0 ? 'danger' : 'accent',
      alerta: cxc.vencido > 0,
      detalle: cxc.vencido > 0 ? `${formatoMoneda(cxc.vencido)} vencido en ${plural(cxc.vencidas, 'cuenta', 'cuentas')}` : `${plural(cxc.cuentas, 'cuenta abierta', 'cuentas abiertas')} · todo al día`,
      enlace: '/cartera'
    },
    stock && {
      clave: 'stock',
      titulo: 'Bajo mínimo',
      valor: stock.agotados + stock.bajos,
      icono: 'alert-triangle',
      tono: stock.agotados > 0 ? 'danger' : stock.bajos > 0 ? 'warning' : 'success',
      alerta: stock.agotados > 0,
      detalle: stock.agotados + stock.bajos === 0 ? 'Todo por encima del mínimo' : `${plural(stock.agotados, 'agotado', 'agotados')} · ${plural(stock.bajos, 'por reponer', 'por reponer')}`,
      enlace: '/inventario/productos?estado=stock_bajo'
    }
  ].filter(Boolean);

  const operacion = [
    caja && {
      clave: 'caja',
      titulo: caja.abierta ? 'Efectivo en caja' : 'Caja cerrada',
      valor: caja.abierta ? caja.esperado : 0,
      formato: 'moneda',
      icono: 'store',
      tono: caja.turnosPorConfirmar > 0 ? 'warning' : caja.abierta ? 'success' : 'neutral',
      detalle: caja.turnosPorConfirmar > 0
        ? plural(caja.turnosPorConfirmar, 'turno por confirmar', 'turnos por confirmar')
        : caja.abierta ? `Abierta desde las ${formatearHora(caja.abiertaDesde)}` : 'Ábrela para vender en efectivo',
      enlace: '/caja'
    },
    pedidos && {
      clave: 'pedidos',
      titulo: 'Pedidos por cobrar',
      valor: pedidos.pendientes,
      icono: 'inbox',
      tono: pedidos.pendientes > 0 ? 'warning' : 'neutral',
      detalle: pedidos.pendientes > 0 ? `${formatoMoneda(pedidos.total)} esperando en caja` : 'Ninguno esperando',
      enlace: pedidos.todos ? '/pedidos/cobrar' : '/pedidos'
    },
    cxp && {
      clave: 'cxp',
      titulo: 'Por pagar vencido',
      valor: cxp.vencido,
      formato: 'moneda',
      icono: 'truck',
      tono: cxp.vencido > 0 ? 'danger' : 'neutral',
      detalle: cxp.cuentasVencidas > 0 ? `${plural(cxp.cuentasVencidas, 'compra vencida', 'compras vencidas')} de ${formatoMoneda(cxp.porPagar)}` : `${formatoMoneda(cxp.porPagar)} por pagar en total`,
      enlace: '/compras/cuentas-por-pagar'
    },
    gastos && {
      clave: 'gastos',
      titulo: 'Gastos por pagar',
      valor: gastos.porPagar,
      formato: 'moneda',
      icono: 'file',
      tono: gastos.vencidos > 0 ? 'danger' : 'neutral',
      detalle: gastos.vencidos > 0 ? `${plural(gastos.vencidos, 'vencido', 'vencidos')} por ${formatoMoneda(gastos.vencido)}` : `${formatoMoneda(gastos.pagadoMes)} pagados este mes`,
      enlace: '/gastos'
    }
  ].filter(Boolean);

  return (
    <div className={cx('tablero-dashboard', actualizando && datos && 'tablero-dashboard--actualizando')}>
      <EncabezadoInicio
        filtro={filtro}
        onFiltro={setFiltro}
        alcance={datos?.alcance}
        actualizado={actualizado}
        actualizando={actualizando}
        onActualizar={recargar}
      />

      {/* La key reinicia las animaciones de entrada al cambiar de periodo */}
      <div key={JSON.stringify(filtro)} className="tablero-dashboard__contenido">
        <section className={cx('tablero-dashboard__kpis', `tablero-dashboard__kpis--${kpis.length}`)} aria-label="Indicadores">
          {kpis.map(({ clave, ...kpi }, i) => (
            <TarjetaKpi key={clave} {...kpi} comparacion={comparacion} cargando={cargando} indice={i} />
          ))}
        </section>

        {operacion.length > 0 && (
          <section className="tablero-dashboard__operacion" aria-label="La operación de ahora">
            {operacion.map(({ clave, ...tarjeta }, i) => <TarjetaOperacion key={clave} {...tarjeta} indice={i} />)}
          </section>
        )}

        <div className="tablero-dashboard__graficas">
          <GraficaVentasGanancia periodo={p} alcance={datos?.alcance} cargando={cargando} />
          <DonaVentas periodo={p} cargando={cargando} />
        </div>

        <div className={cx('tablero-dashboard__rankings', datos?.alcance === 'propio' && 'tablero-dashboard__rankings--uno')}>
          {datos?.alcance !== 'propio' && <RankingVendedores periodo={p} cargando={cargando} />}
          <TopProductos periodo={p} cargando={cargando} />
        </div>

        <div className="tablero-dashboard__final">
          <UltimasVentas datos={datos} cargando={cargando} />
          {puedeConfigurar && <PrimerosPasos />}
        </div>
      </div>
    </div>
  );
}

export default TableroDashboard;
