import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Button from '../Button/Button';
import { useBloquearScroll } from '../../hooks/useBloquearScroll';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { cx } from '../../utils/clases';
import './Modal.css';

// Modales abiertos, del de abajo al de arriba
const pila = [];

/**
 * Ventana modal. Escala al abrir y en móvil sube desde abajo (hoja).
 *   <Modal abierto={abierto} onClose={cerrar} titulo="Nuevo usuario" pie={<Button>Guardar</Button>}>
 *     ...formulario...
 *   </Modal>
 * Se cierra con Esc, con la X o al tocar el fondo (cerrarAlTocarFondo). Si hay un modal sobre
 * otro (por ejemplo, buscar el cliente dentro del cobro), Esc cierra solo el de encima.
 * Tamaños: sm, md, lg.
 */
function Modal({
  abierto,
  onClose,
  titulo,
  descripcion,
  children,
  pie,
  tamano = 'md',
  cerrarAlTocarFondo = true,
  ocultarCerrar = false,
  className
}) {
  const idTitulo = useId();
  const ventana = useRef(null);

  // El modal sigue montado mientras corre la animación de salida
  const [visible, setVisible] = useState(abierto);
  const [abiertoAnterior, setAbiertoAnterior] = useState(abierto);
  if (abierto !== abiertoAnterior) {
    setAbiertoAnterior(abierto);
    if (abierto) setVisible(true);
  }
  const cerrando = visible && !abierto;

  useBloquearScroll(visible);
  useFocusTrap(ventana, abierto);

  // Esc cierra solo el modal de encima (puede haber uno abierto sobre otro)
  const alCerrar = useRef(onClose);
  useEffect(() => {
    alCerrar.current = onClose;
  });
  useEffect(() => {
    if (!abierto) return undefined;
    const yo = Symbol('modal');
    pila.push(yo);
    const alPresionar = (evento) => {
      if (evento.key === 'Escape' && pila[pila.length - 1] === yo) alCerrar.current?.();
    };
    document.addEventListener('keydown', alPresionar);
    return () => {
      pila.splice(pila.indexOf(yo), 1);
      document.removeEventListener('keydown', alPresionar);
    };
  }, [abierto]);

  if (!visible) return null;

  const alTerminarAnimacion = (evento) => {
    if (evento.target === evento.currentTarget && cerrando) setVisible(false);
  };

  return createPortal(
    <div
      className={cx('modal', cerrando && 'modal--closing')}
      onAnimationEnd={alTerminarAnimacion}
    >
      <div
        className="modal__backdrop"
        onClick={cerrarAlTocarFondo ? onClose : undefined}
        aria-hidden="true"
      />
      <div
        ref={ventana}
        className={cx('modal__dialog', `modal__dialog--${tamano}`, className)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titulo ? idTitulo : undefined}
        tabIndex={-1}
      >
        {(titulo || !ocultarCerrar) && (
          <header className="modal__header">
            <div className="modal__heading">
              {titulo && <h2 id={idTitulo} className="modal__title">{titulo}</h2>}
              {descripcion && <p className="modal__description">{descripcion}</p>}
            </div>
            {!ocultarCerrar && (
              <Button variante="ghost" tamano="sm" icono="close" soloIcono aria-label="Cerrar" onClick={onClose} className="modal__close" />
            )}
          </header>
        )}
        <div className="modal__body">{children}</div>
        {pie && <footer className="modal__footer">{pie}</footer>}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
