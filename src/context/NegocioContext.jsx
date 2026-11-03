import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { obtenerConfiguracionPublica } from '../modules/configuracion/services/configuracion.service';
import { urlArchivo } from '../utils/archivos';

/**
 * Nombre y logo del negocio, para mostrarlos en el login, el sidebar y el inicio.
 * Se consultan sin sesión (/configuracion/publica). Después de guardar la configuración
 * se llama a actualizarNegocio() para verlos al instante, sin recargar.
 */

const NOMBRE_POR_DEFECTO = 'Mi almacén de repuestos';

// eslint-disable-next-line react-refresh/only-export-components
export const NegocioContext = createContext(null);

export function NegocioProvider({ children }) {
  const [negocio, setNegocio] = useState({ nombreNegocio: NOMBRE_POR_DEFECTO, logoUrl: null, cargado: false });

  useEffect(() => {
    let vigente = true;
    obtenerConfiguracionPublica()
      .then((datos) => vigente && setNegocio({ ...datos, cargado: true }))
      // Si el backend no responde se queda con el nombre por defecto
      .catch(() => vigente && setNegocio((actual) => ({ ...actual, cargado: true })));
    return () => {
      vigente = false;
    };
  }, []);

  // El título de la pestaña del navegador lleva el nombre del negocio
  useEffect(() => {
    document.title = negocio.nombreNegocio === NOMBRE_POR_DEFECTO ? 'NexRide' : `${negocio.nombreNegocio} · NexRide`;
  }, [negocio.nombreNegocio]);

  const actualizarNegocio = useCallback(({ nombreNegocio, logoUrl }) => {
    setNegocio((actual) => ({
      ...actual,
      ...(nombreNegocio !== undefined && { nombreNegocio }),
      ...(logoUrl !== undefined && { logoUrl })
    }));
  }, []);

  const valor = useMemo(() => ({
    nombreNegocio: negocio.nombreNegocio,
    // URL completa, lista para <img src>
    logo: urlArchivo(negocio.logoUrl),
    cargado: negocio.cargado,
    actualizarNegocio
  }), [negocio, actualizarNegocio]);

  return <NegocioContext.Provider value={valor}>{children}</NegocioContext.Provider>;
}
