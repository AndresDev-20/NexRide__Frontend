import { Link } from 'react-router-dom';
import Icon from '../../../../components/Icon/Icon';
import { ICONOS } from '../../utils/formatoInforme';
import './TarjetaInforme.css';

/**
 * Tarjeta de un informe en el centro de informes: ícono, título y descripción.
 * Lleva al visor del informe. `indice` escalona la entrada en cascada.
 */
function TarjetaInforme({ informe, indice = 0 }) {
  return (
    <Link to={`/informes/${informe.tipo}`} className="tarjeta-informe" style={{ '--stagger-index': indice }}>
      <span className="tarjeta-informe__icono">
        <Icon nombre={ICONOS[informe.tipo] ?? 'chart'} tamano={24} />
      </span>
      <span className="tarjeta-informe__texto">
        <strong className="tarjeta-informe__titulo">{informe.titulo}</strong>
        <span className="tarjeta-informe__descripcion">{informe.descripcion}</span>
      </span>
      <Icon nombre="chevron-right" tamano={20} className="tarjeta-informe__flecha" />
    </Link>
  );
}

export default TarjetaInforme;
