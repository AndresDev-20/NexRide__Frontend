import { useId, useRef, useState } from 'react';
import Icon from '../Icon/Icon';
import Button from '../Button/Button';
import { cx } from '../../utils/clases';
import './FileDrop.css';

const tamanoLegible = (bytes) => (bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/**
 * Zona para arrastrar o elegir un archivo (no imágenes: para eso está ImageUpload).
 *   <FileDrop extensiones={['.xlsx']} maxMB={5} archivo={archivo} onArchivo={setArchivo} />
 * Valida extensión y tamaño en el navegador. `onArchivo(null)` cuando se quita.
 */
function FileDrop({ extensiones = [], maxMB = 5, archivo, onArchivo, texto = 'Arrastra el archivo aquí o', disabled = false, className }) {
  const id = useId();
  const campo = useRef(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [error, setError] = useState('');

  const recibir = (nuevo) => {
    if (!nuevo || disabled) return;
    const extension = `.${nuevo.name.split('.').pop()}`.toLowerCase();
    if (extensiones.length && !extensiones.includes(extension)) {
      setError(`El archivo debe ser ${extensiones.join(' o ')}`);
      return;
    }
    if (nuevo.size > maxMB * 1024 * 1024) {
      setError(`El archivo pesa ${tamanoLegible(nuevo.size)}. El máximo es ${maxMB} MB`);
      return;
    }
    setError('');
    onArchivo(nuevo);
  };

  return (
    <div className={cx('file-drop', className)}>
      {archivo ? (
        <div className="file-drop__file">
          <span className="file-drop__file-icon"><Icon nombre="file" tamano={24} /></span>
          <span className="file-drop__file-text">
            <span className="file-drop__file-name">{archivo.name}</span>
            <span className="file-drop__file-size">{tamanoLegible(archivo.size)}</span>
          </span>
          {!disabled && (
            <Button variante="ghost" tamano="sm" icono="close" soloIcono aria-label="Quitar archivo" onClick={() => {
              onArchivo(null);
              if (campo.current) campo.current.value = '';
            }} />
          )}
        </div>
      ) : (
        <label
          htmlFor={id}
          className={cx('file-drop__zone', arrastrando && 'file-drop__zone--over')}
          onDragOver={(e) => {
            e.preventDefault();
            setArrastrando(true);
          }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={(e) => {
            e.preventDefault();
            setArrastrando(false);
            recibir(e.dataTransfer.files?.[0]);
          }}
        >
          <span className="file-drop__icon"><Icon nombre="upload" tamano={28} /></span>
          <span>{texto} <strong>elige uno</strong></span>
          <small>{extensiones.join(', ')} · máximo {maxMB} MB</small>
        </label>
      )}
      <input
        ref={campo}
        id={id}
        type="file"
        accept={extensiones.join(',')}
        className="visually-hidden"
        disabled={disabled}
        onChange={(e) => recibir(e.target.files?.[0])}
      />
      {error && <p className="file-drop__error" role="alert">{error}</p>}
    </div>
  );
}

export default FileDrop;
