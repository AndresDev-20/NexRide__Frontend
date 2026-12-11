import { Link } from 'react-router-dom';
import Table from '../../../../components/Table/Table';
import Badge from '../../../../components/Badge/Badge';
import { TIPOS_MOVIMIENTO } from '../../services/inventario.service';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { formatearFechaHora } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import { usePermiso } from '../../../../hooks/usePermiso';
import { PERMISOS } from '../../../../utils/permisos';
import './KardexTabla.css';

/**
 * Tabla de movimientos de inventario (kardex). Entradas en verde (+), salidas en rojo (−).
 * `mostrarProducto` agrega la columna del producto (en el kardex general).
 * El costo solo aparece si la API lo envía (permiso ver_costos).
 */
function KardexTabla({ movimientos, cargando, error, onReintentar, mostrarProducto = false, vacio }) {
  const conCostos = movimientos.some((m) => m.costoUnitario !== undefined);
  const puedeVerCompras = usePermiso(PERMISOS.COMPRAS_VER);

  const columnas = [
    {
      clave: 'fecha',
      titulo: 'Fecha',
      principal: !mostrarProducto,
      render: (m) => <span className="kardex__fecha">{formatearFechaHora(m.createdAt)}</span>
    },
    ...(mostrarProducto ? [{
      clave: 'producto',
      titulo: 'Producto',
      principal: true,
      render: (m) => (
        <Link to={`/inventario/productos/${m.producto?.id}`} className="kardex__producto" onClick={(e) => e.stopPropagation()}>
          {m.producto?.nombre}
          <small>{m.producto?.referencia}</small>
        </Link>
      )
    }] : []),
    {
      clave: 'tipo',
      titulo: 'Movimiento',
      render: (m) => <Badge variante={m.esEntrada ? 'success' : 'danger'}>{TIPOS_MOVIMIENTO[m.tipo] || m.tipo}</Badge>
    },
    {
      clave: 'cantidad',
      titulo: 'Cantidad',
      alinear: 'derecha',
      render: (m) => (
        <strong className={cx('kardex__cantidad', 'tabular', m.esEntrada ? 'kardex__cantidad--entrada' : 'kardex__cantidad--salida')}>
          {m.esEntrada ? '+' : '−'}{formatoNumero(m.cantidad)}
        </strong>
      )
    },
    {
      clave: 'stock',
      titulo: 'Stock',
      alinear: 'derecha',
      render: (m) => <span className="tabular kardex__stock">{formatoNumero(m.stockAnterior)} → <strong>{formatoNumero(m.stockNuevo)}</strong></span>
    },
    ...(conCostos ? [{
      clave: 'costo',
      titulo: 'Costo unit.',
      alinear: 'derecha',
      ocultarEnMovil: true,
      // En el kardex general (con la columna del producto) no cabe en laptop
      soloMonitor: mostrarProducto,
      render: (m) => <span className="tabular">{formatoMoneda(m.costoUnitario)}</span>
    }] : []),
    {
      clave: 'usuario',
      titulo: 'Usuario',
      ocultarEnMovil: true,
      soloMonitor: true,
      render: (m) => m.usuario?.nombre || 'Sistema'
    },
    {
      clave: 'motivo',
      titulo: 'Motivo',
      render: (m) => (
        <span className="kardex__motivo">
          {m.motivo || '—'}
          {/* Movimientos de una compra: enlace a la compra (si el rol puede verlas) */}
          {m.documentoTipo === 'compra' && puedeVerCompras && (
            <Link to={`/compras/${m.documentoId}`} className="kardex__documento" onClick={(e) => e.stopPropagation()}>Ver compra</Link>
          )}
        </span>
      )
    }
  ];

  return (
    <Table
      columnas={columnas}
      datos={movimientos}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      vacio={vacio || { icono: 'history', titulo: 'Sin movimientos', descripcion: 'Aquí aparecerá cada entrada y salida' }}
      className="kardex"
    />
  );
}

export default KardexTabla;
