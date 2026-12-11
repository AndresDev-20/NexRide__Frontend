import { useEffect, useState } from 'react';
import Card from '../../../../components/Card/Card';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import GraficaDona from '../../../../components/GraficaDona/GraficaDona';
import { obtenerGastosPorCategoria } from '../../services/gastos.service';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { hoyBogota } from '../../../../utils/fechas';
import { nombreDelMes } from '../../utils/calendario';
import './GastosPorCategoria.css';

/**
 * Dona con los gastos del mes o del año por categoría (sin los anulados), con lo pagado y lo
 * que falta por pagar. Se vuelve a pedir cuando cambia `version` (después de registrar o pagar).
 */
function GastosPorCategoria({ version }) {
  const [periodo, setPeriodo] = useState('mes');
  const [carga, setCarga] = useState({ clave: null, datos: null, error: null });
  const hoy = hoyBogota();
  const fecha = periodo === 'mes' ? hoy.slice(0, 7) : hoy.slice(0, 4);
  const clave = `${periodo}-${fecha}-${version}`;

  useEffect(() => {
    let vigente = true;
    obtenerGastosPorCategoria({ periodo, fecha })
      .then((datos) => vigente && setCarga({ clave, datos, error: null }))
      .catch((error) => vigente && setCarga({ clave, datos: null, error }));
    return () => {
      vigente = false;
    };
  }, [periodo, fecha, clave]);

  const { datos, error } = carga;
  const cargando = carga.clave !== clave;
  const pagado = datos?.categorias.reduce((suma, c) => suma + c.pagado, 0) ?? 0;
  const pendiente = datos?.categorias.reduce((suma, c) => suma + c.pendiente, 0) ?? 0;

  return (
    <Card
      titulo="Por categoría"
      descripcion={periodo === 'mes' ? nombreDelMes(fecha) : `Año ${fecha}`}
      acciones={(
        <SegmentedControl
          etiqueta="Periodo"
          tamano="sm"
          valor={periodo}
          onCambiar={setPeriodo}
          opciones={[{ valor: 'mes', etiqueta: 'Mes' }, { valor: 'anio', etiqueta: 'Año' }]}
        />
      )}
      className="gastos-categoria"
    >
      {error && <EmptyState compacto variante="error" descripcion={error.message} />}
      {!error && cargando && <Skeleton forma="rectangulo" alto="16rem" />}
      {!error && !cargando && datos.categorias.length === 0 && (
        <EmptyState compacto icono="chart" titulo="Sin gastos" descripcion={periodo === 'mes' ? 'Aún no hay gastos este mes' : 'Aún no hay gastos este año'} />
      )}
      {!error && !cargando && datos.categorias.length > 0 && (
        <>
          <GraficaDona
            datos={datos.categorias.map((c) => ({ nombre: c.nombre, valor: c.total }))}
            tituloCentro={periodo === 'mes' ? 'Este mes' : 'Este año'}
            etiqueta="Gastos por categoría"
          />
          <dl className="gastos-categoria__totales">
            <div>
              <dt>Pagado</dt>
              <dd className="tabular gastos-categoria__pagado">{formatoMoneda(pagado)}</dd>
            </div>
            <div>
              <dt>Falta por pagar</dt>
              <dd className="tabular gastos-categoria__pendiente">{formatoMoneda(pendiente)}</dd>
            </div>
          </dl>
        </>
      )}
    </Card>
  );
}

export default GastosPorCategoria;
