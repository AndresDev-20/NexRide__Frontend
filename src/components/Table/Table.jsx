import EmptyState from '../EmptyState/EmptyState';
import Skeleton from '../Skeleton/Skeleton';
import { cx } from '../../utils/clases';
import './Table.css';

/**
 * Tabla de datos. En escritorio es una tabla; en móvil cada fila se vuelve una tarjeta.
 *
 *   const columnas = [
 *     { clave: 'nombre', titulo: 'Producto', principal: true },
 *     { clave: 'stock', titulo: 'Stock', alinear: 'derecha' },
 *     { clave: 'precio', titulo: 'Precio', alinear: 'derecha', render: (p) => formatoMoneda(p.precio) },
 *     { clave: 'acciones', titulo: '', acciones: true, render: (p) => <Button ... /> }
 *   ];
 *   <Table columnas={columnas} datos={productos} cargando={cargando} error={error} onReintentar={recargar}
 *          vacio={{ titulo: 'No hay productos' }} />
 *
 * Opciones de columna: principal (título de la tarjeta en móvil), alinear ('derecha' | 'centro'),
 * acciones (sin etiqueta, al final), ocultarEnMovil, soloMonitor (se oculta antes de 1440 px, para
 * columnas secundarias de tablas anchas), ancho.
 * `compacta`: celdas angostas también en monitor (tablas con muchas columnas en una columna estrecha).
 */
function Table({
  columnas,
  datos = [],
  cargando = false,
  error,
  onReintentar,
  vacio = {},
  claveFila = 'id',
  onFilaClick,
  filasSkeleton = 5,
  compacta = false,
  className
}) {
  const clasesCelda = (columna) => cx(
    'table__cell',
    columna.alinear && `table__cell--${columna.alinear}`,
    columna.principal && 'table__cell--primary',
    columna.acciones && 'table__cell--actions',
    columna.ocultarEnMovil && 'table__cell--hide-mobile',
    columna.soloMonitor && 'table__cell--monitor'
  );

  if (error && !cargando) {
    return (
      <div className={cx('table', 'table--state', className)}>
        <EmptyState variante="error" descripcion={error.message || error} onReintentar={onReintentar} />
      </div>
    );
  }

  if (!cargando && datos.length === 0) {
    return (
      <div className={cx('table', 'table--state', className)}>
        <EmptyState {...vacio} />
      </div>
    );
  }

  return (
    <div className={cx('table', compacta && 'table--compacta', className)}>
      <table className="table__element">
        <thead className="table__head">
          <tr>
            {columnas.map((columna) => (
              <th key={columna.clave} scope="col" className={clasesCelda(columna)} style={{ width: columna.ancho }}>
                {columna.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cargando
            ? Array.from({ length: filasSkeleton }, (_, i) => (
              <tr key={`skeleton-${i}`} className="table__row table__row--skeleton">
                {columnas.map((columna) => (
                  <td key={columna.clave} className={clasesCelda(columna)} data-label={columna.titulo}>
                    <Skeleton ancho={columna.acciones ? '2rem' : '80%'} />
                  </td>
                ))}
              </tr>
            ))
            : datos.map((fila, indice) => (
              <tr
                key={fila[claveFila] ?? indice}
                className={cx('table__row', 'cascade-item', onFilaClick && 'table__row--clickable')}
                style={{ '--stagger-index': indice }}
                onClick={onFilaClick ? () => onFilaClick(fila) : undefined}
              >
                {columnas.map((columna) => (
                  <td key={columna.clave} className={clasesCelda(columna)} data-label={columna.titulo}>
                    {columna.render ? columna.render(fila, indice) : fila[columna.clave]}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

export default Table;
