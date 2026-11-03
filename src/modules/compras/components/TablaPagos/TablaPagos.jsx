import Table from '../../../../components/Table/Table';
import Badge from '../../../../components/Badge/Badge';
import Button from '../../../../components/Button/Button';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFecha } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import './TablaPagos.css';

/**
 * Historial de pagos de una cuenta por pagar. Los anulados salen tachados con su motivo.
 * Con `onAnular` aparece el botón para anular cada pago activo.
 */
function TablaPagos({ pagos, onAnular }) {
  const columnas = [
    {
      clave: 'fecha',
      titulo: 'Fecha',
      principal: true,
      render: (p) => <span className={cx(p.estado === 'anulado' && 'tabla-pagos__anulado')}>{formatearFecha(p.fecha)}</span>
    },
    {
      clave: 'valor',
      titulo: 'Valor',
      alinear: 'derecha',
      render: (p) => <strong className={cx('tabular', p.estado === 'anulado' && 'tabla-pagos__anulado')}>{formatoMoneda(p.valor)}</strong>
    },
    {
      clave: 'metodo',
      titulo: 'Método',
      render: (p) => (
        <span className="tabla-pagos__metodo">
          {p.metodoPago?.nombre}
          {p.referencia && <small>Ref. {p.referencia}</small>}
        </span>
      )
    },
    { clave: 'usuario', titulo: 'Registró', ocultarEnMovil: true, render: (p) => p.usuario?.nombre || '—' },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (p) => (p.estado === 'anulado'
        ? <span className="tabla-pagos__motivo"><Badge variante="neutral">Anulado</Badge> {p.motivoAnulacion}</span>
        : <Badge variante="success" punto>Activo</Badge>)
    },
    ...(onAnular ? [{
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (p) => p.estado === 'activo' && (
        <Button variante="ghost" tamano="sm" icono="close" onClick={() => onAnular(p)}>Anular</Button>
      )
    }] : [])
  ];

  return (
    <Table
      columnas={columnas}
      datos={pagos}
      vacio={{ icono: 'wallet', titulo: 'Sin pagos', descripcion: 'Todavía no se ha abonado nada a esta cuenta' }}
    />
  );
}

export default TablaPagos;
