import Icon from '../../../../components/Icon/Icon';
import './TecladoNumerico.css';

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'limpiar', '0', 'borrar'];

/**
 * Teclado numérico grande para tablet (contar sin abrir el teclado del sistema).
 *   <TecladoNumerico valor={texto} onCambiar={setTexto} maximo={7} />
 * `valor` es texto ("12"); `maximo` es la cantidad de dígitos.
 */
function TecladoNumerico({ valor, onCambiar, maximo = 7, disabled = false }) {
  const pulsar = (tecla) => {
    if (tecla === 'limpiar') return onCambiar('');
    if (tecla === 'borrar') return onCambiar(valor.slice(0, -1));
    if (valor.length >= maximo) return undefined;
    return onCambiar(valor === '0' ? tecla : valor + tecla);
  };

  return (
    <div className="teclado-numerico" role="group" aria-label="Teclado numérico">
      {TECLAS.map((tecla) => (
        <button
          key={tecla}
          type="button"
          className={`teclado-numerico__tecla${['limpiar', 'borrar'].includes(tecla) ? ' teclado-numerico__tecla--accion' : ''}`}
          onClick={() => pulsar(tecla)}
          disabled={disabled}
          aria-label={{ limpiar: 'Borrar todo', borrar: 'Borrar un número' }[tecla] ?? tecla}
        >
          {tecla === 'borrar' ? <Icon nombre="arrow-left" tamano={22} /> : tecla === 'limpiar' ? 'C' : tecla}
        </button>
      ))}
    </div>
  );
}

export default TecladoNumerico;
