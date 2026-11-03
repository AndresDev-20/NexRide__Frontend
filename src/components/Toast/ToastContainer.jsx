import { createPortal } from 'react-dom';
import Toast from './Toast';
import './Toast.css';

// Zona fija donde se apilan los toasts. La pinta ToastProvider.
function ToastContainer({ toasts, onClose }) {
  return createPortal(
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <Toast key={toast.id} {...toast} onClose={() => onClose(toast.id)} />
      ))}
    </div>,
    document.body
  );
}

export default ToastContainer;
