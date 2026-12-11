import { Link } from 'react-router-dom';
import Card from '../../../../components/Card/Card';
import Avatar from '../../../../components/Avatar/Avatar';
import Icon from '../../../../components/Icon/Icon';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import RankingBarras from '../../../../components/RankingBarras/RankingBarras';
import { usePermiso } from '../../../../hooks/usePermiso';
import { PERMISOS } from '../../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { textoPeriodo } from '../../utils/periodo';
import './RankingVendedores.css';

/**
 * Ranking de vendedores del periodo (solo con todo el negocio): avatar, barra proporcional,
 * número de ventas y, con permiso de costos, la utilidad bruta que dejó cada uno.
 */
function RankingVendedores({ periodo, cargando }) {
  const puedeInforme = usePermiso(PERMISOS.INFORMES_VENTAS);

  return (
    <Card
      titulo="Ventas por vendedor"
      descripcion={cargando ? 'Ranking del periodo' : `Ranking · ${textoPeriodo(periodo)}`}
      acciones={puedeInforme && <Link to="/informes/ventas" className="ranking-vendedores__ver">Ver informe <Icon nombre="chevron-right" tamano={14} /></Link>}
      className="ranking-vendedores"
    >
      {cargando ? (
        <Skeleton lineas={5} />
      ) : periodo.vendedores.length === 0 ? (
        <EmptyState compacto icono="users" titulo="Nadie ha vendido en este periodo" />
      ) : (
        <RankingBarras
          items={periodo.vendedores.map((v) => ({
            id: v.vendedorId,
            titulo: v.nombre,
            subtitulo: `${formatoNumero(v.ventas)} ${v.ventas === 1 ? 'venta' : 'ventas'}${v.utilidad !== undefined ? ` · utilidad ${formatoMoneda(v.utilidad)}` : ''}`,
            valor: v.total,
            avatar: <Avatar nombre={v.nombre} tamano="sm" />
          }))}
        />
      )}
    </Card>
  );
}

export default RankingVendedores;
