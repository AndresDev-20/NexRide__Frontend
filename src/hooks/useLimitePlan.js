import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import { ENDPOINTS } from '../api/endpoints';

/**
 * Cuánto usa el almacén de un límite de su plan ('usuarios' | 'cajas' | 'productos').
 *   const limite = useLimitePlan('usuarios', version);
 *   → { plan, usados, maximo, lleno, cerca } o null mientras carga (o si falla).
 * `version` vuelve a preguntar (por ejemplo, después de crear o activar uno).
 * maximo null = sin límite. `cerca` = 75 % o más.
 */
export function useLimitePlan(tipo, version = 0) {
  const [limite, setLimite] = useState(null);

  useEffect(() => {
    let vigente = true;
    axiosClient.get(ENDPOINTS.plan)
      .then(({ data }) => {
        if (!vigente) return;
        const plan = data.data;
        const usados = plan.uso[tipo] ?? 0;
        const maximo = plan.limites[tipo] ?? null;
        setLimite({
          plan: plan.nombre,
          usados,
          maximo,
          lleno: maximo !== null && usados >= maximo,
          cerca: maximo !== null && maximo > 0 && usados / maximo >= 0.75
        });
      })
      .catch(() => vigente && setLimite(null));
    return () => {
      vigente = false;
    };
  }, [tipo, version]);

  return limite;
}
