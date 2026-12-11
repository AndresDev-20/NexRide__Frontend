import { useEffect, useState } from 'react';
import { listarFinancierasActivas } from '../services/financieras.service';

/**
 * Financieras activas para escoger en el cobro. Solo se piden si `activo` (el usuario puede
 * vender por financiera). Devuelve [] mientras carga o si falla.
 */
export function useFinancieras(activo = true) {
  const [financieras, setFinancieras] = useState([]);

  useEffect(() => {
    if (!activo) return undefined;
    let vigente = true;
    listarFinancierasActivas().then((lista) => vigente && setFinancieras(lista)).catch(() => {});
    return () => {
      vigente = false;
    };
  }, [activo]);

  return financieras;
}
