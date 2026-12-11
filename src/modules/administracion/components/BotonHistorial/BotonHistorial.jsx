import { useNavigate } from 'react-router-dom';
import Button from '../../../../components/Button/Button';
import { useAuth } from '../../../../hooks/useAuth';
import { PERMISOS } from '../../../../utils/permisos';

/**
 * Botón "Historial": abre la auditoría filtrada por un registro (quién lo creó, editó, anuló…).
 *   <BotonHistorial entidad="ventas" id={venta.id} />
 * Solo aparece si el usuario tiene el permiso de ver la auditoría.
 */
function BotonHistorial({ entidad, id }) {
  const navegar = useNavigate();
  const { tienePermiso } = useAuth();
  if (!tienePermiso(PERMISOS.AUDITORIA_VER) || !id) return null;
  return (
    <Button variante="secondary" icono="history" onClick={() => navegar(`/administracion/auditoria?entidad=${entidad}&entidadId=${id}`)}>
      Historial
    </Button>
  );
}

export default BotonHistorial;
