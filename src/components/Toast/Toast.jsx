import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './Toast.css';

const ICONOS = {
  exito: 'check-circle',
  error: 'alert-circle',
  aviso: 'alert-triangle',
  info: 'info'
};

// Una notificación. Se crea con useToast(); este componente solo la dibuja.
function Toast({ tipo, titulo, mensaje, duracion, accion, saliendo, onClose }) {
  return (
    <div
      className={cx('toast', `toast--${tipo}`, saliendo && 'toast--leaving')}
      role={tipo === 'error' ? 'alert' : 'status'}
    >
      <Icon nombre={ICONOS[tipo]} tamano={22} className="toast__icon" />
      <div className="toast__content">
        {titulo && <p className="toast__title">{titulo}</p>}
        <p className="toast__message">{mensaje}</p>
        {accion && (
          <button
            type="button"
            className="toast__accion"
            onClick={() => {
              accion.onClick();
              onClose();
            }}
          >
            {accion.texto}
          </button>
        )}
      </div>
      <button type="button" className="toast__close" onClick={onClose} aria-label="Cerrar notificación">
        <Icon nombre="close" tamano={16} />
      </button>
      {duracion > 0 && (
        <span className="toast__progress" style={{ animationDuration: `${duracion}ms` }} aria-hidden="true" />
      )}
    </div>
  );
}

export default Toast;
