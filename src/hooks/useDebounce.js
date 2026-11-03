import { useEffect, useState } from 'react';

// Devuelve el valor solo cuando deja de cambiar por `espera` ms (buscadores)
export function useDebounce(valor, espera = 400) {
  const [valorDiferido, setValorDiferido] = useState(valor);

  useEffect(() => {
    const temporizador = setTimeout(() => setValorDiferido(valor), espera);
    return () => clearTimeout(temporizador);
  }, [valor, espera]);

  return valorDiferido;
}
