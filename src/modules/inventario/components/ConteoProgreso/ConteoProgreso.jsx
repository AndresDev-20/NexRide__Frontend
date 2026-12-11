import Icon from '../../../../components/Icon/Icon';
import { useContador } from '../../../../hooks/useContador';
import { formatoMoneda, formatoNumero } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './ConteoProgreso.css';

// Un bloque del resumen: suben, bajan o sin cambio
function Bloque({ tipo, icono, titulo, productos, unidades, valor }) {
  const cuantos = useContador(productos);
  return (
    <div className={cx('conteo-progreso__bloque', `conteo-progreso__bloque--${tipo}`)}>
      <span className="conteo-progreso__icono"><Icon nombre={icono} tamano={18} /></span>
      <span className="conteo-progreso__titulo">{titulo}</span>
      <strong className="conteo-progreso__numero">{formatoNumero(Math.round(cuantos))}</strong>
      <span className="conteo-progreso__detalle">
        {unidades !== undefined && `${tipo === 'baja' ? '−' : '+'}${formatoNumero(unidades)} unidades`}
        {valor !== undefined && <> · {formatoMoneda(valor)}</>}
      </span>
    </div>
  );
}

/**
 * Avance del conteo y lo que va a pasar (abierto) o lo que pasó (aplicado) con el stock.
 * `resumen` viene de la API; sin permiso de costos no trae valores en pesos.
 */
function ConteoProgreso({ resumen, estado }) {
  const abierto = estado === 'abierto';
  const porcentaje = resumen.total ? Math.min(100, Math.round((resumen.contados / resumen.total) * 100)) : 0;
  const contados = useContador(resumen.contados);

  return (
    <section className="conteo-progreso" aria-label="Avance del conteo">
      {abierto && (
        <div className="conteo-progreso__avance">
          <div className="conteo-progreso__cifras">
            <span>
              <strong className="conteo-progreso__contados">{formatoNumero(Math.round(contados))}</strong>
              {' '}de {formatoNumero(resumen.total)} productos contados
            </span>
            <span className="conteo-progreso__porcentaje">{porcentaje}%</span>
          </div>
          <span className="conteo-progreso__barra" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={porcentaje}>
            <span style={{ transform: `scaleX(${porcentaje / 100})` }} />
          </span>
          {resumen.sinContar > 0 && (
            <span className="conteo-progreso__nota">Faltan {formatoNumero(resumen.sinContar)}. Lo que no se cuente no cambia.</span>
          )}
        </div>
      )}

      <div className="conteo-progreso__bloques">
        <Bloque tipo="sube" icono="arrow-up" titulo={abierto ? 'Van a subir' : 'Subieron'} {...resumen.entradas} />
        <Bloque tipo="baja" icono="arrow-down" titulo={abierto ? 'Van a bajar' : 'Bajaron'} {...resumen.salidas} />
        <Bloque tipo="igual" icono="check" titulo="Sin cambio" productos={resumen.sinCambio} />
      </div>
    </section>
  );
}

export default ConteoProgreso;
