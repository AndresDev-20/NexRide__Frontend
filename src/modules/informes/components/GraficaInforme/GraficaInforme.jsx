import Card from '../../../../components/Card/Card';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import GraficaBarras from '../../../../components/GraficaBarras/GraficaBarras';
import GraficaArea from '../../../../components/GraficaArea/GraficaArea';
import GraficaDona from '../../../../components/GraficaDona/GraficaDona';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { pesosCortos } from '../../../../utils/graficas';

/**
 * Una serie de un informe con la gráfica que le corresponde:
 * barras → GraficaBarras (una o varias series), linea → GraficaArea, dona → GraficaDona.
 * `serie` = { titulo, tipo, claves: [{ clave, nombre, formato }], datos: [{ etiqueta, … }] }.
 * Si todo está en 0 muestra "Sin datos en este rango".
 */
function GraficaInforme({ serie, className }) {
  const { claves, datos, tipo, titulo } = serie;
  const enPesos = claves[0].formato === 'moneda';
  const formatoValor = enPesos ? formatoMoneda : formatoNumero;
  const formatoEjeY = enPesos ? pesosCortos : (v) => formatoNumero(v);
  const hayDatos = datos.some((d) => claves.some((c) => Number(d[c.clave])));

  let grafica;
  if (!hayDatos) {
    grafica = <EmptyState compacto icono="chart" titulo="Sin datos en este rango" />;
  } else if (tipo === 'dona') {
    grafica = (
      <GraficaDona
        datos={datos.filter((d) => Number(d[claves[0].clave]) > 0).map((d) => ({ nombre: d.etiqueta, valor: Number(d[claves[0].clave]) }))}
        formatoValor={formatoValor}
        etiqueta={titulo}
      />
    );
  } else if (tipo === 'linea') {
    grafica = (
      <GraficaArea
        datos={datos}
        ejeX="etiqueta"
        series={claves.map((c, i) => ({ clave: c.clave, nombre: c.nombre, tipo: i === 0 ? 'area' : 'linea' }))}
        formatoValor={formatoValor}
        formatoEjeY={formatoEjeY}
        etiqueta={titulo}
      />
    );
  } else {
    grafica = (
      <GraficaBarras
        datos={datos}
        ejeX="etiqueta"
        series={claves.map((c) => ({ clave: c.clave, nombre: c.nombre }))}
        formatoValor={formatoValor}
        formatoEjeY={formatoEjeY}
        etiqueta={titulo}
      />
    );
  }

  return <Card titulo={titulo} className={className}>{grafica}</Card>;
}

export default GraficaInforme;
