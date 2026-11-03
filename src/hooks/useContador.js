import { useEffect, useRef, useState } from 'react';

const reducirMovimiento = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Cuenta animada desde el valor anterior hasta `destino` (dashboard, StatCard).
 * Con prefers-reduced-motion salta directo al número final.
 */
export function useContador(destino, duracion = 900) {
  const [valor, setValor] = useState(0);
  const desde = useRef(0);

  useEffect(() => {
    const final = Number(destino) || 0;
    const inicio = desde.current;
    const tiempo = reducirMovimiento() ? 0 : duracion;
    const comienzo = performance.now();
    let cuadro;

    const paso = (ahora) => {
      const progreso = tiempo === 0 ? 1 : Math.min((ahora - comienzo) / tiempo, 1);
      // easeOutCubic: arranca rápido y frena al final
      const suavizado = 1 - (1 - progreso) ** 3;
      setValor(inicio + (final - inicio) * suavizado);
      if (progreso < 1) cuadro = requestAnimationFrame(paso);
      else desde.current = final;
    };

    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [destino, duracion]);

  return valor;
}
