import { Link } from 'react-router-dom';
import Table from '../../../../components/Table/Table';
import Badge from '../../../../components/Badge/Badge';
import Button from '../../../../components/Button/Button';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearHora } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import './TablaMovimientosCaja.css';

const ORIGENES = {
  manual: 'Manual',
  venta: 'Venta',
  anulacion_venta: 'Venta anulada',
  abono_cliente: 'Abono de cliente',
  pago_proveedor: 'Pago a proveedor'
};

/**
 * Movimientos de efectivo de un turno: entradas en verde (+), salidas en rojo (−).
 * Los que vienen de una venta enlazan a ella. Con `onAnular` aparece el botón para anular
 * los manuales que sigan activos.
 */
function TablaMovimientosCaja({ movimientos, cargando, onAnular }) {
  const columnas = [
    { clave: 'hora', titulo: 'Hora', render: (m) => <span className={cx(m.estado === 'anulado' && 'tabla-mov-caja__anulado')}>{formatearHora(m.createdAt)}</span> },
    {
      clave: 'concepto',
      titulo: 'Concepto',
      principal: true,
      render: (m) => (
        <span className="tabla-mov-caja__concepto">
          {m.documentoTipo === 'venta' && m.documentoId
            ? <Link to={`/ventas/${m.documentoId}`} onClick={(e) => e.stopPropagation()}>{m.concepto}</Link>
            : <span className={cx(m.estado === 'anulado' && 'tabla-mov-caja__anulado')}>{m.concepto}</span>}
          <small>{ORIGENES[m.origen] ?? m.origen}{m.usuario ? ` · ${m.usuario.nombre}` : ''}</small>
          {m.estado === 'anulado' && <small className="tabla-mov-caja__motivo">Anulado: {m.motivoAnulacion}</small>}
        </span>
      )
    },
    {
      clave: 'monto',
      titulo: 'Monto',
      alinear: 'derecha',
      render: (m) => (
        <strong className={cx('tabular', m.tipo === 'ingreso' ? 'tabla-mov-caja__entra' : 'tabla-mov-caja__sale', m.estado === 'anulado' && 'tabla-mov-caja__anulado')}>
          {m.tipo === 'ingreso' ? '+' : '−'} {formatoMoneda(m.monto)}
        </strong>
      )
    },
    {
      clave: 'estado',
      titulo: '',
      acciones: true,
      render: (m) => {
        if (m.estado === 'anulado') return <Badge variante="neutral">Anulado</Badge>;
        if (onAnular && m.origen === 'manual') return <Button variante="ghost" tamano="sm" icono="close" onClick={() => onAnular(m)}>Anular</Button>;
        return null;
      }
    }
  ];

  return (
    <Table
      columnas={columnas}
      datos={movimientos}
      cargando={cargando}
      vacio={{ icono: 'wallet', titulo: 'Sin movimientos', descripcion: 'Aquí aparecen las ventas en efectivo, los ingresos y los retiros del turno', compacto: true }}
    />
  );
}

export default TablaMovimientosCaja;
