import { useContext } from 'react';
import { NegocioContext } from '../context/NegocioContext';

// { nombreNegocio, logo (URL completa o null), cargado, actualizarNegocio }
export function useNegocio() {
  const contexto = useContext(NegocioContext);
  if (!contexto) throw new Error('useNegocio debe usarse dentro de NegocioProvider');
  return contexto;
}
