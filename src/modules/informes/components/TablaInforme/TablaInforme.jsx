import Card from '../../../../components/Card/Card';
import Table from '../../../../components/Table/Table';
import { cx } from '../../../../utils/clases';
import { esNumerico, formatoDe, textoValor } from '../../utils/formatoInforme';
import './TablaInforme.css';

/**
 * Una tabla de un informe: cada columna con su formato (pesos, número, %, fecha o según la
 * fila), los negativos en rojo y la fila de totales en negrita al final.
 * En móvil la tabla se vuelve tarjetas (lo hace Table).
 * `tabla` = { titulo, columnas: [{ clave, titulo, formato }], filas, totales? }.
 */
function TablaInforme({ tabla }) {
  const filas = [
    ...tabla.filas.map((f, i) => ({ ...f, _clave: i })),
    ...(tabla.totales ? [{ ...tabla.totales, _clave: 'total', _total: true }] : [])
  ];

  const columnas = tabla.columnas.map((c, i) => ({
    clave: c.clave,
    titulo: c.titulo,
    principal: i === 0,
    alinear: esNumerico(c.formato) ? 'derecha' : undefined,
    render: (fila) => {
      const formato = formatoDe(c, fila);
      const valor = fila[c.clave];
      const negativo = ['moneda', 'porcentaje'].includes(formato) && Number(valor) < 0;
      return (
        <span className={cx(esNumerico(formato) && 'tabular', negativo && 'tabla-informe__negativo', fila._total && 'tabla-informe__total')}>
          {textoValor(valor, formato)}
        </span>
      );
    }
  }));

  return (
    <Card titulo={tabla.titulo} sinPadding className="tabla-informe">
      <Table
        columnas={columnas}
        datos={filas}
        claveFila="_clave"
        vacio={{ icono: 'search', titulo: 'Sin datos en este rango' }}
      />
    </Card>
  );
}

export default TablaInforme;
