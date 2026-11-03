import Card from '../../../../components/Card/Card';
import Avatar from '../../../../components/Avatar/Avatar';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import RankingBarras from '../../../../components/RankingBarras/RankingBarras';
import { formatoNumero } from '../../../../utils/formatoMoneda';
import './RankingsDashboard.css';

/**
 * Top 5 productos de la semana y vendedores de hoy (este último solo con todo el negocio).
 */
function RankingsDashboard({ datos, cargando }) {
  const conVendedores = !cargando && datos.alcance === 'negocio';

  return (
    <div className="rankings-dashboard">
      <Card titulo="Lo más vendido" descripcion="Últimos 7 días" className="rankings-dashboard__card">
        {cargando ? (
          <Skeleton lineas={5} />
        ) : datos.topProductos.length === 0 ? (
          <EmptyState compacto icono="box" titulo="Sin ventas esta semana" />
        ) : (
          <RankingBarras
            items={datos.topProductos.map((p) => ({
              id: p.productoId,
              titulo: p.nombre,
              subtitulo: `${formatoNumero(p.unidades)} und · ${p.referencia}`,
              valor: p.total,
              enlace: `/inventario/productos/${p.productoId}`
            }))}
          />
        )}
      </Card>

      {conVendedores && (
        <Card titulo="Vendedores de hoy" className="rankings-dashboard__card">
          {datos.vendedores.length === 0 ? (
            <EmptyState compacto icono="users" titulo="Nadie ha vendido hoy" />
          ) : (
            <RankingBarras
              items={datos.vendedores.map((v) => ({
                id: v.vendedorId,
                titulo: v.nombre,
                subtitulo: `${formatoNumero(v.ventas)} venta(s)`,
                valor: v.total,
                avatar: <Avatar nombre={v.nombre} tamano="sm" />
              }))}
            />
          )}
        </Card>
      )}
    </div>
  );
}

export default RankingsDashboard;
