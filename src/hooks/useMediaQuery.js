import { useCallback, useSyncExternalStore } from 'react';

// true mientras la media query se cumpla. Ej: useMediaQuery(BREAKPOINTS.laptop)
export function useMediaQuery(consulta) {
  const suscribir = useCallback((avisar) => {
    const media = window.matchMedia(consulta);
    media.addEventListener('change', avisar);
    return () => media.removeEventListener('change', avisar);
  }, [consulta]);

  return useSyncExternalStore(suscribir, () => window.matchMedia(consulta).matches);
}

export const BREAKPOINTS = {
  tablet: '(min-width: 768px)',
  laptop: '(min-width: 1024px)',
  monitor: '(min-width: 1440px)'
};
