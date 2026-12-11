import { createContext, useCallback, useMemo, useRef, useState } from 'react';
import ToastContainer from '../components/Toast/ToastContainer';

/**
 * Notificaciones flotantes.
 *   const toast = useToast();
 *   toast.exito('Venta registrada');
 *   toast.error('No hay stock suficiente', { titulo: 'No se pudo vender' });
 *   toast.info('P-00012 de Juan', { titulo: 'Nuevo pedido', accion: { texto: 'Cobrar', onClick } });
 * `accion` agrega un botón; al tocarlo se ejecuta y el toast se cierra.
 */

const DURACION_POR_DEFECTO = 4000;
// Lo que dura la animación de salida antes de quitar el toast de la lista
const DURACION_SALIDA = 250;
const MAXIMO_VISIBLES = 4;

// eslint-disable-next-line react-refresh/only-export-components
export const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const contador = useRef(0);

  const cerrar = useCallback((id) => {
    setToasts((lista) => lista.map((t) => (t.id === id ? { ...t, saliendo: true } : t)));
    setTimeout(() => {
      setToasts((lista) => lista.filter((t) => t.id !== id));
    }, DURACION_SALIDA);
  }, []);

  const mostrar = useCallback((tipo, mensaje, { titulo, duracion = DURACION_POR_DEFECTO, accion } = {}) => {
    contador.current += 1;
    const id = contador.current;
    setToasts((lista) => {
      // Si el mismo mensaje ya está en pantalla no se repite (por ejemplo, el aviso de sesión
      // cerrada y el error de la petición que la detectó)
      if (lista.some((t) => t.mensaje === mensaje && !t.saliendo)) return lista;
      return [...lista.slice(-(MAXIMO_VISIBLES - 1)), { id, tipo, mensaje, titulo, duracion, accion }];
    });
    if (duracion > 0) setTimeout(() => cerrar(id), duracion);
    return id;
  }, [cerrar]);

  const api = useMemo(() => ({
    exito: (mensaje, opciones) => mostrar('exito', mensaje, opciones),
    error: (mensaje, opciones) => mostrar('error', mensaje, opciones),
    aviso: (mensaje, opciones) => mostrar('aviso', mensaje, opciones),
    info: (mensaje, opciones) => mostrar('info', mensaje, opciones),
    cerrar
  }), [mostrar, cerrar]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastContainer toasts={toasts} onClose={cerrar} />
    </ToastContext.Provider>
  );
}
