import { useEffect, useState } from 'react';
import { obtenerEstadoCaja } from '../../caja/services/caja.service';
import { usePermiso } from '../../../hooks/usePermiso';
import { PERMISOS } from '../../../utils/permisos';

/**
 * Estado de la caja para pagar un gasto en efectivo: { abierta, efectivo }.
 * - abierta: true / false, o null si no se sabe (sin permiso de caja o falló la consulta);
 *   en ese caso se deja intentar y el backend decide.
 * - efectivo: lo que debería haber en la caja ahora (null si no se sabe).
 * Solo consulta mientras `activo` es true (por ejemplo, con el modal abierto).
 */
export function useEstadoCaja(activo = true) {
  const puedeVerCaja = usePermiso(PERMISOS.CAJA_VER);
  const [estado, setEstado] = useState({ abierta: null, efectivo: null });

  useEffect(() => {
    if (!activo || !puedeVerCaja) return undefined;
    let vigente = true;
    obtenerEstadoCaja()
      .then((e) => vigente && setEstado({ abierta: Boolean(e.turno), efectivo: e.turno?.montoEsperado ?? null }))
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [activo, puedeVerCaja]);

  return estado;
}
