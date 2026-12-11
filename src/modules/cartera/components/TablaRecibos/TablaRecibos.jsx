import Table from '../../../../components/Table/Table';
import Badge from '../../../../components/Badge/Badge';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFechaHora } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import './TablaRecibos.css';

/**
 * Recibos de abono: número, fecha, cliente, medio, quién lo recibió y valor. Los anulados
 * salen tachados. `onVer(recibo)` abre el recibo al tocar la fila.
 * Sin `mostrarCliente` (por ejemplo, dentro del estado de cuenta) no repite el cliente.
 */
function TablaRecibos({ recibos, cargando, error, onReintentar, onVer, mostrarCliente = true, vacio }) {
  const anulado = (r) => r.estado === 'anulado';

  const columnas = [
    {
      clave: 'numero',
      titulo: 'Recibo',
      principal: true,
      render: (r) => (
        <span className="tabla-recibos__numero">
          <strong className={cx(anulado(r) && 'tabla-recibos__tachado')}>{r.numero}</strong>
          <small>{formatearFechaHora(r.creadoEn)}{r.cuentas > 1 ? ` · ${r.cuentas} ventas` : ''}</small>
        </span>
      )
    },
    ...(mostrarCliente ? [{ clave: 'cliente', titulo: 'Cliente', render: (r) => r.cliente?.nombre }] : []),
    { clave: 'metodo', titulo: 'Medio', render: (r) => r.metodoPago },
    { clave: 'usuario', titulo: 'Recibió', ocultarEnMovil: true, render: (r) => r.usuario ?? '—' },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (r) => (anulado(r) ? <Badge variante="neutral">Anulado</Badge> : <Badge variante="success" punto>Activo</Badge>)
    },
    {
      clave: 'valor',
      titulo: 'Valor',
      alinear: 'derecha',
      render: (r) => <strong className={cx('tabular', anulado(r) ? 'tabla-recibos__tachado' : 'tabla-recibos__valor')}>{formatoMoneda(r.valor)}</strong>
    }
  ];

  return (
    <Table
      columnas={columnas}
      datos={recibos}
      claveFila="numero"
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      onFilaClick={onVer}
      vacio={vacio ?? { icono: 'file', titulo: 'Sin recibos', descripcion: 'Aquí aparecen los abonos de los clientes' }}
    />
  );
}

export default TablaRecibos;
