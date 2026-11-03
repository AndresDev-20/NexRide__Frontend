import { useEffect, useId, useRef, useState } from 'react';
import Icon from '../Icon/Icon';
import Button from '../Button/Button';
import { TIPOS_IMAGEN } from '../../utils/archivos';
import { cx } from '../../utils/clases';
import './ImageUpload.css';

/**
 * Subir una imagen: arrastrar y soltar o hacer clic, vista previa, barra de progreso y quitar.
 *   <ImageUpload
 *     etiqueta="Logo" urlActual={logoUrl} maxMB={2}
 *     onSubir={(archivo, alProgresar) => subirLogo(archivo, alProgresar)}
 *     onQuitar={quitarLogo}
 *   />
 * - Valida tipo (PNG, JPG, WEBP) y tamaño antes de enviar, con mensajes en español.
 * - `onSubir` y `onQuitar` devuelven promesas; si fallan, el componente muestra el error.
 * - `urlActual` es la URL completa de la imagen guardada (o null).
 */
function ImageUpload({
  etiqueta,
  ayuda,
  urlActual,
  onSubir,
  onQuitar,
  maxMB = 2,
  disabled = false,
  forma = 'cuadrada',
  className
}) {
  const idCampo = useId();
  const campo = useRef(null);
  const urlLocal = useRef(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [progreso, setProgreso] = useState(null);
  const [vistaPrevia, setVistaPrevia] = useState(null);
  const [quitando, setQuitando] = useState(false);
  const [error, setError] = useState('');

  // Libera la vista previa local cuando el componente se desmonta
  useEffect(() => () => {
    if (urlLocal.current) URL.revokeObjectURL(urlLocal.current);
  }, []);

  const limpiarVistaPrevia = () => {
    if (urlLocal.current) URL.revokeObjectURL(urlLocal.current);
    urlLocal.current = null;
    setVistaPrevia(null);
  };

  const procesar = async (archivo) => {
    if (!archivo || disabled) return;
    setError('');

    if (!TIPOS_IMAGEN.includes(archivo.type)) {
      setError('Solo se permiten imágenes PNG, JPG o WEBP');
      return;
    }
    if (archivo.size > maxMB * 1024 * 1024) {
      setError(`La imagen pesa ${(archivo.size / 1024 / 1024).toFixed(1)} MB. El máximo es ${maxMB} MB`);
      return;
    }

    limpiarVistaPrevia();
    urlLocal.current = URL.createObjectURL(archivo);
    setVistaPrevia(urlLocal.current);
    setProgreso(0);

    try {
      await onSubir(archivo, setProgreso);
    } catch (err) {
      setError(err.message || 'No se pudo subir la imagen');
    } finally {
      setProgreso(null);
      limpiarVistaPrevia();
      if (campo.current) campo.current.value = '';
    }
  };

  const quitar = async () => {
    setError('');
    setQuitando(true);
    try {
      await onQuitar();
    } catch (err) {
      setError(err.message || 'No se pudo quitar la imagen');
    } finally {
      setQuitando(false);
    }
  };

  const subiendo = progreso !== null;
  const imagen = vistaPrevia || urlActual;

  return (
    <div className={cx('image-upload', `image-upload--${forma}`, disabled && 'image-upload--disabled', className)}>
      {etiqueta && <p className="image-upload__label" id={`${idCampo}-etiqueta`}>{etiqueta}</p>}

      <div className="image-upload__body">
        <label
          htmlFor={idCampo}
          className={cx('image-upload__drop', arrastrando && 'image-upload__drop--over', imagen && 'image-upload__drop--filled')}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setArrastrando(true);
          }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={(e) => {
            e.preventDefault();
            setArrastrando(false);
            procesar(e.dataTransfer.files?.[0]);
          }}
        >
          {imagen ? (
            <img src={imagen} alt="" className="image-upload__preview" />
          ) : (
            <span className="image-upload__placeholder">
              <Icon nombre="upload" tamano={28} />
              <span>Arrastra una imagen o <strong>haz clic</strong></span>
            </span>
          )}

          {subiendo && (
            <span className="image-upload__progress" aria-hidden="true">
              <span className="image-upload__progress-bar" style={{ transform: `scaleX(${progreso / 100})` }} />
            </span>
          )}

          <input
            ref={campo}
            id={idCampo}
            type="file"
            accept={TIPOS_IMAGEN.join(',')}
            className="visually-hidden"
            disabled={disabled || subiendo}
            aria-labelledby={etiqueta ? `${idCampo}-etiqueta` : undefined}
            onChange={(e) => procesar(e.target.files?.[0])}
          />
        </label>

        <div className="image-upload__side">
          <p className="image-upload__help">{ayuda || `PNG, JPG o WEBP. Máximo ${maxMB} MB.`}</p>
          {subiendo && <p className="image-upload__status" role="status">Subiendo… {progreso}%</p>}
          {error && <p className="image-upload__error" role="alert">{error}</p>}
          {!disabled && (
            <div className="image-upload__actions">
              <Button variante="secondary" tamano="sm" icono="upload" onClick={() => campo.current?.click()} disabled={subiendo || quitando}>
                {urlActual ? 'Cambiar' : 'Subir imagen'}
              </Button>
              {urlActual && onQuitar && (
                <Button variante="ghost" tamano="sm" icono="trash" onClick={quitar} cargando={quitando} disabled={subiendo}>Quitar</Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ImageUpload;
