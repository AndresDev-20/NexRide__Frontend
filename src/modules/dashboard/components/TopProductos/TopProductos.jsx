import { Link } from 'react-router-dom';
import Card from '../../../../components/Card/Card';
import Icon from '../../../../components/Icon/Icon';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import RankingBarras from '../../../../components/RankingBarras/RankingBarras';
import { usePermiso } from '../../../../hooks/usePermiso';
import { PERMISOS } from '../../../../utils/permisos';
import { formatoNumero } from '../../../../utils/formatoMoneda';
import { textoPeriodo } from '../../utils/periodo';
import './TopProductos.css';

/**
 * Los 5 productos que más vendieron en el periodo (por valor): posición, referencia,
 * unidades y barra proporcional. Cada uno lleva a su ficha.
 */
function TopProductos({ periodo, cargando }) {
  const puedeInforme = usePermiso(PERMISOS.INFORMES_VENTAS);

  return (
    <Card
      titulo="Productos más vendidos"
      descripcion={cargando ? 'Por valor vendido' : `Por valor vendido · ${textoPeriodo(periodo)}`}
      acciones={puedeInforme && <Link to="/informes/productos" className="top-productos__ver">Ver todos <Icon nombre="chevron-right" tamano={14} /></Link>}
      className="top-productos"
    >
      {cargando ? (
        <Skeleton lineas={5} />
      ) : periodo.topProductos.length === 0 ? (
        <EmptyState compacto icono="box" titulo="Sin ventas en este periodo" />
      ) : (
        <RankingBarras
          items={periodo.topProductos.map((p) => ({
            id: p.productoId,
            titulo: p.nombre,
            subtitulo: `${p.referencia} · ${formatoNumero(p.unidades)} und`,
            valor: p.total,
            enlace: `/inventario/productos/${p.productoId}`
          }))}
        />
      )}
    </Card>
  );
}

export default TopProductos;
