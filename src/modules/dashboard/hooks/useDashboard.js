import { useCallback, useEffect, useState } from 'react';
import { obtenerDashboard } from '../services/dashboard.service';

// Cada cuánto se actualiza solo el dashboard
const INTERVALO = 60000;

/**
 * Datos del dashboard para el periodo escogido, con actualización automática cada minuto y al
 * volver a la pestaña. Al cambiar de periodo o al actualizar conserva los datos anteriores (no
 * vuelve a mostrar esqueletos) y marca `actualizando` para que la pantalla lo indique.
 * Devuelve { datos, error, cargando (solo la primera vez), actualizando, actualizado, recargar }.
 */
export function useDashboard(filtro) {
  const [estado, setEstado] = useState({ datos: null, error: null, actualizado: null });
  const [version, setVersion] = useState(0);
  const [actualizando, setActualizando] = useState(true);
  const clave = JSON.stringify(filtro ?? {});

  // Al cambiar de periodo se marca enseguida que está actualizando (ajuste durante el render)
  const [claveAnterior, setClaveAnterior] = useState(clave);
  if (clave !== claveAnterior) {
    setClaveAnterior(clave);
    setActualizando(true);
  }

  const recargar = useCallback(() => {
    setActualizando(true);
    setVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    let vigente = true;
    obtenerDashboard(JSON.parse(clave))
      .then((datos) => vigente && setEstado({ datos, error: null, actualizado: new Date() }))
      .catch((error) => vigente && setEstado((e) => ({ ...e, error })))
      .finally(() => vigente && setActualizando(false));
    return () => {
      vigente = false;
    };
  }, [clave, version]);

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
