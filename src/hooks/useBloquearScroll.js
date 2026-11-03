import { useEffect } from 'react';

// Cuántos modales o drawers hay abiertos a la vez; el scroll vuelve cuando se cierra el último
let abiertos = 0;

// Evita que la página de fondo se desplace mientras hay un modal o drawer abierto
export function useBloquearScroll(activo) {
  useEffect(() => {
    if (!activo) return undefined;
    abiertos += 1;
    document.body.style.overflow = 'hidden';
    return () => {
      abiertos -= 1;
      if (abiertos === 0) document.body.style.overflow = '';
    };
  }, [activo]);
}
