import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { TAMANOS_LETRA } from '../utils/tema';

/**
 * Tema (claro u oscuro) y tamaño de letra.
 * Se guardan en localStorage y se aplican en <html> con data-theme y --font-scale.
 * Si el usuario nunca eligió tema, se usa el del sistema operativo.
 */

const CLAVE_TEMA = 'nexride:tema';
const CLAVE_LETRA = 'nexride:tamano-letra';

const leer = (clave) => {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
};

const guardar = (clave, valor) => {
  try {
    localStorage.setItem(clave, valor);
  } catch {
    // Sin almacenamiento: la preferencia dura solo esta visita
  }
};

const temaInicial = () => {
  const guardado = leer(CLAVE_TEMA);
  if (guardado === 'light' || guardado === 'dark') return guardado;
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
};

const letraInicial = () => {
  const guardado = leer(CLAVE_LETRA);
  return guardado in TAMANOS_LETRA ? guardado : 'normal';
};

// eslint-disable-next-line react-refresh/only-export-components
export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [tema, setTema] = useState(temaInicial);
  const [tamanoLetra, setTamanoLetra] = useState(letraInicial);

  useEffect(() => {
    document.documentElement.dataset.theme = tema;
    guardar(CLAVE_TEMA, tema);
  }, [tema]);

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', TAMANOS_LETRA[tamanoLetra].escala);
    guardar(CLAVE_LETRA, tamanoLetra);
  }, [tamanoLetra]);

  const alternarTema = useCallback(() => {
    setTema((actual) => (actual === 'dark' ? 'light' : 'dark'));
  }, []);

  const valor = useMemo(() => ({
    tema,
    esOscuro: tema === 'dark',
    setTema,
    alternarTema,
    tamanoLetra,
    setTamanoLetra
  }), [tema, alternarTema, tamanoLetra]);

  return <ThemeContext.Provider value={valor}>{children}</ThemeContext.Provider>;
}
