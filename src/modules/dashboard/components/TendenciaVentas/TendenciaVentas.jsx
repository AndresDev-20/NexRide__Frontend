import { useState } from 'react';
import Card from '../../../../components/Card/Card';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import GraficaBarras from '../../../../components/GraficaBarras/GraficaBarras';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFechaLarga } from '../../../../utils/fechas';
import './TendenciaVentas.css';

const DIAS_SEMANA = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

// "2026-11-02" → "lun 2" (7 días) o "2" (30 días)
const etiquetaDia = (dias) => (fecha) => {
  const d = new Date(`${fecha}T12:00:00Z`);
  return dias === 7 ? `${DIAS_SEMANA[d.getUTCDay()]} ${d.getUTCDate()}` : String(d.getUTCDate());
};

/**
 * Tendencia de ventas de los últimos 7 o 30 días (barras; hoy resaltado) con el total del periodo.
 */
function TendenciaVentas({ datos, cargando }) {
  const [dias, setDias] = useState(7);

  const serie = datos?.tendencia.slice(-dias) ?? [];
  const total = serie.reduce((suma, d) => suma + d.total, 0);

  return (
    <Card
      titulo="Tendencia"
      descripcion={cargando ? 'Últimos días' : `${formatoMoneda(total)} en ${dias} días`}
      acciones={(
        <SegmentedControl
          etiqueta="Días"
          tamano="sm"
          valor={dias}
          onCambiar={setDias}
          opciones={[{ valor: 7, etiqueta: '7 días' }, { valor: 30, etiqueta: '30 días' }]}
        />
      )}
      className="tendencia-ventas"
    >
      {cargando ? (
        <Skeleton forma="rectangulo" alto="14rem" />
      ) : (
        <GraficaBarras
          key={dias}
          datos={serie}
          clave="total"
          nombre="Vendido"
          ejeX="dia"
          formatoEjeX={etiquetaDia(dias)}
          formatoEtiqueta={formatearFechaLarga}
          resaltarUltimo
          etiqueta={`Gráfica de ventas de los últimos ${dias} días`}
        />
      )}
    </Card>
  );
}

export default TendenciaVentas;
