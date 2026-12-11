import { useState } from 'react';
import Card from '../../../../components/Card/Card';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import GraficaDona from '../../../../components/GraficaDona/GraficaDona';
import { textoPeriodo } from '../../utils/periodo';
import './DonaVentas.css';

const VISTAS = [
  { valor: 'categorias', etiqueta: 'Categorías' },
  { valor: 'metodos', etiqueta: 'Medios de pago' }
];

/**
 * Dona del inicio: cómo se reparte lo vendido en el periodo, por categoría de repuesto
 * (las 5 que más venden y "Otras") o por medio de pago. El total va en el centro.
 */
function DonaVentas({ periodo, cargando }) {
  const [vista, setVista] = useState('categorias');

  let contenido;
  if (cargando) contenido = <Skeleton forma="circulo" ancho="12rem" alto="12rem" />;
  else {
    const lista = vista === 'categorias' ? periodo.categorias : periodo.metodos;
    const datos = lista.filter((d) => d.total > 0).map((d) => ({ nombre: d.nombre, valor: d.total }));
    contenido = datos.length === 0
      ? <EmptyState compacto icono="chart" titulo="Sin ventas en este periodo" />
      : (
        <GraficaDona
          key={`${vista}-${periodo.clave}-${periodo.desde}`}
          datos={datos}
          tituloCentro="Total vendido"
          alto={220}
          etiqueta={`Ventas por ${vista === 'categorias' ? 'categoría' : 'medio de pago'}`}
        />
      );
  }

  return (
    <Card
      titulo={vista === 'categorias' ? 'Ventas por categoría' : 'Ventas por medio de pago'}
      descripcion={cargando ? 'Participación en el periodo' : `Participación · ${textoPeriodo(periodo)}`}
      className="dona-ventas"
    >
      <SegmentedControl etiqueta="Ver por" tamano="sm" opciones={VISTAS} valor={vista} onCambiar={setVista} className="dona-ventas__vistas" />
      <div className="dona-ventas__contenido">{contenido}</div>
    </Card>
  );
}

export default DonaVentas;
