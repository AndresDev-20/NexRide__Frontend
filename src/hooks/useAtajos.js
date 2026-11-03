import { useEffect, useRef } from 'react';

/**
 * Atajos de teclado de una pantalla (por ejemplo el punto de venta).
 *   useAtajos({ F2: enfocarBuscador, F8: cobrar, Delete: quitarUltimo }, { activo: !modalAbierto });
 * - Las teclas son las de `event.key` ('F2', 'Escape', 'Delete', 'Enter').
 * - Las teclas de función (F1–F12) funcionan aunque el cursor esté en un campo; las demás
 *   no, para no estorbar mientras se escribe.
 * - Siempre usa la versión más reciente de cada función (no hace falta useCallback).
 */
export function useAtajos(mapa, { activo = true } = {}) {
  const actual = useRef(mapa);

  useEffect(() => {
    actual.current = mapa;
  });

  useEffect(() => {
    if (!activo) return undefined;
    const alPresionar = (evento) => {
      const accion = actual.current[evento.key];
      if (!accion) return;
      const esFuncion = /^F\d{1,2}$/.test(evento.key);
      const escribiendo = ['INPUT', 'TEXTAREA', 'SELECT'].includes(evento.target.tagName) || evento.target.isContentEditable;
      if (escribiendo && !esFuncion) return;
      evento.preventDefault();
      accion(evento);
    };
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [activo]);
}
