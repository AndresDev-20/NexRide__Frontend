import { useCallback, useEffect, useState } from 'react';
import { obtenerDashboard } from '../services/dashboard.service';

// Cada cuánto se actualiza solo el dashboard
const INTERVALO = 60000;

/**
 * Datos del dashboard con actualización automática cada minuto y al volver a la pestaña.
 * Mientras actualiza conserva los datos anteriores (no vuelve a mostrar esqueletos).
 * Devuelve { datos, error, cargando (solo la primera vez), actualizando, actualizado, recargar }.
 */
export function useDashboard() {
  const [estado, setEstado] = useState({ datos: null, error: null, actualizado: null });
  const [version, setVersion] = useState(0);
  const [actualizando, setActualizando] = useState(true);

  const recargar = useCallback(() => {
    setActualizando(true);
    setVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    let vigente = true;
    obtenerDashboard()
      .then((datos) => vigente && setEstado({ datos, error: null, actualizado: new Date() }))
      .catch((error) => vigente && setEstado((e) => ({ ...e, error })))
      .finally(() => vigente && setActualizando(false));
    return () => {
      vigente = false;
    };
  }, [version]);

  useEffect(() => {
    const intervalo = setInterval(recargar, INTERVALO);
    window.addEventListener('focus', recargar);
    return () => {
      clearInterval(intervalo);
      window.removeEventListener('focus', recargar);
    };
  }, [recargar]);

  return { ...estado, cargando: !estado.datos && !estado.error, actualizando, recargar };
}
