import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

/**
 * Todo lo del inicio en una sola petición: hoy vs. ayer, ventas por hora, tendencia de 30 días,
 * medios de pago, top productos, vendedores y los bloques de caja, stock y cuentas según permisos.
 */
export const obtenerDashboard = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.dashboard);
  return data.data;
};
