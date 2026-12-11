import Icon from '../../../../components/Icon/Icon';
import { useContador } from '../../../../hooks/useContador';
import { cx } from '../../../../utils/clases';
import { textoValor } from '../../utils/formatoInforme';
import './IndicadorInforme.css';

/**
 * Una cifra del resumen de un informe: etiqueta y valor con contador animado.
 * - Negativo (por ejemplo, una utilidad en pérdida): en rojo.
 * - Variaciones (comparativos, claves que empiezan por "variacion"): flecha verde o roja.
 * - Sin valor (null): "—", por ejemplo una variación sin nada con qué comparar.
 * `dato` = { clave, etiqueta, valor, formato } del backend.
 */
function IndicadorInforme({ dato, indice = 0 }) {
  const animado = useContador(dato.valor ?? 0);
  const sinValor = dato.valor === null || dato.valor === undefined;
  const esVariacion = dato.clave.startsWith('variacion');
  const negativo = !sinValor && dato.valor < 0;
  // Los conteos se muestran enteros mientras animan
  const mostrado = dato.formato === 'numero' ? Math.round(animado) : animado;

  return (
    <article
      className={cx(
        'indicador-informe',
        negativo && 'indicador-informe--negativo',
        esVariacion && !sinValor && (negativo ? 'indicador-informe--baja' : 'indicador-informe--sube')
      )}
      style={{ '--stagger-index': indice }}
    >
      <p className="indicador-informe__etiqueta">{dato.etiqueta}</p>
      <p className="indicador-informe__valor tabular">
        {esVariacion && !sinValor && <Icon nombre={negativo ? 'trending-down' : 'trending-up'} tamano={18} />}
        {sinValor ? '—' : textoValor(mostrado, dato.formato)}
      </p>
    </article>
  );
}

export default IndicadorInforme;
