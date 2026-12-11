import { useRef, useState } from 'react';
import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './LectorCodigo.css';

/**
 * Campo para el lector de código de barras. El lector funciona como un teclado: escribe el
 * código muy rápido y termina con Enter. También sirve para escribirlo a mano.
 *   <LectorCodigo onCodigo={async (codigo) => { const p = await buscarPorCodigo(codigo); … }} />
 * - `onCodigo` devuelve una promesa: si falla, el campo tiembla y muestra el mensaje.
 * - Al terminar bien se limpia y queda listo para el siguiente escaneo.
 * - `tamano="lg"` para el punto de venta.
 * - `accionError({ codigo, error, limpiar })`: algo para mostrar junto al error (por ejemplo,
 *   "Crear producto" cuando el código no existe). `limpiar()` deja el campo listo otra vez.
 */
function LectorCodigo({ onCodigo, accionError, placeholder = 'Escanea o escribe el código y presiona Enter', tamano = 'md', autoFocus = false, className }) {
  const campo = useRef(null);
  const [valor, setValor] = useState('');
  const [estado, setEstado] = useState({ tipo: 'idle', mensaje: '' });

  const procesar = async () => {
    const codigo = valor.trim();
    if (!codigo || estado.tipo === 'buscando') return;
    setEstado({ tipo: 'buscando', mensaje: '' });
    try {
      await onCodigo(codigo);
      setValor('');
      setEstado({ tipo: 'ok', mensaje: '' });
    } catch (error) {
      setEstado({ tipo: 'error', mensaje: error.message || 'No se encontró el código', codigo, error });
      campo.current?.select();
    }
  };

  return (
    <div className={cx('lector-codigo', `lector-codigo--${tamano}`, `lector-codigo--${estado.tipo}`, className)}>
      <div key={estado.tipo === 'error' ? estado.mensaje : 'campo'} className="lector-codigo__box">
        <Icon nombre="barcode" tamano={tamano === 'lg' ? 24 : 20} className="lector-codigo__icon" />
        <input
          ref={campo}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className="lector-codigo__input"
          value={valor}
          placeholder={placeholder}
          aria-label="Código de barras"
          aria-invalid={estado.tipo === 'error' || undefined}
          autoFocus={autoFocus}
          onChange={(e) => {
            setValor(e.target.value);
            if (estado.tipo !== 'idle') setEstado({ tipo: 'idle', mensaje: '' });
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              procesar();
            }
          }}
        />
        <span className="lector-codigo__pulse" aria-hidden="true" />
      </div>
      {estado.tipo === 'error' && (
        <p className="lector-codigo__error" role="alert">
          <span>{estado.mensaje}</span>
          {accionError?.({
            codigo: estado.codigo,
            error: estado.error,
            limpiar: () => {
              setValor('');
              setEstado({ tipo: 'idle', mensaje: '' });
            }
          })}
        </p>
      )}
    </div>
  );
}

export default LectorCodigo;
