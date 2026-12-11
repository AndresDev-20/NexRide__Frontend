import { Link } from 'react-router-dom';
import Icon from '../../../../components/Icon/Icon';
import { useContador } from '../../../../hooks/useContador';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './TarjetaOperacion.css';

/**
 * Tarjeta de la operación del día (caja, pedidos, por pagar, gastos):
 *   <TarjetaOperacion titulo="Por pagar vencido" valor={0} formato="moneda" icono="truck"
 *     detalle="0 compras vencidas" tono="danger" enlace="/compras/cuentas-por-pagar" />
 * `tono`: neutral, success, warning o danger (cambia el color del ícono y del borde).
 */
function TarjetaOperacion({ titulo, valor = 0, formato = 'numero', icono, detalle, tono = 'neutral', enlace, indice = 0 }) {
  const animado = useContador(valor);
  const texto = formato === 'moneda' ? formatoMoneda(animado) : formatoNumero(animado);
  const clases = cx('tarjeta-operacion', `tarjeta-operacion--${tono}`);
  const contenido = (
    <>
      <span className="tarjeta-operacion__icono"><Icon nombre={icono} tamano={20} /></span>
      <span className="tarjeta-operacion__cuerpo">
        <span className="tarjeta-operacion__titulo">{titulo}</span>
        <strong className="tarjeta-operacion__valor tabular">{texto}</strong>
        {detalle && <span className="tarjeta-operacion__detalle">{detalle}</span>}
      </span>
      {enlace && <Icon nombre="chevron-right" tamano={16} className="tarjeta-operacion__flecha" />}
    </>
  );
  const estilo = { '--stagger-index': indice };

  return enlace
    ? <Link to={enlace} className={clases} style={estilo}>{contenido}</Link>
    : <article className={clases} style={estilo}>{contenido}</article>;
}

export default TarjetaOperacion;
