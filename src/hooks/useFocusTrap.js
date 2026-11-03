import { useEffect } from 'react';

const ENFOCABLES = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Mantiene el foco del teclado dentro de `ref` mientras `activo` sea true (modales, drawer)
 * y lo devuelve al elemento que lo tenía al cerrarse.
 */
export function useFocusTrap(ref, activo) {
  useEffect(() => {
    if (!activo || !ref.current) return undefined;

    const contenedor = ref.current;
    const anterior = document.activeElement;

    const primero = contenedor.querySelector('[data-autofocus]') || contenedor.querySelector(ENFOCABLES);
    (primero || contenedor).focus({ preventScroll: true });

    const alPresionar = (evento) => {
      if (evento.key !== 'Tab') return;
      const elementos = [...contenedor.querySelectorAll(ENFOCABLES)];
      if (elementos.length === 0) {
        evento.preventDefault();
        return;
      }
      const inicio = elementos[0];
      const fin = elementos[elementos.length - 1];
      if (evento.shiftKey && document.activeElement === inicio) {
        evento.preventDefault();
        fin.focus();
      } else if (!evento.shiftKey && document.activeElement === fin) {
        evento.preventDefault();
        inicio.focus();
      }
    };

    contenedor.addEventListener('keydown', alPresionar);
    return () => {
      contenedor.removeEventListener('keydown', alPresionar);
      anterior?.focus?.({ preventScroll: true });
    };
  }, [ref, activo]);
}
