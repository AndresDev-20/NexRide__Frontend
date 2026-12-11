import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

/**
 * Todo lo del inicio en una sola petición. `filtro` es el periodo escogido:
 * { periodo: 'hoy' | 'ayer' | '7d' | '30d' | '12m' } o { dia: 'AAAA-MM-DD' } o { mes: 'AAAA-MM' }.
 * La respuesta trae `periodo` (indicadores contra el periodo anterior, serie, categorías, medios
 * de pago, top y vendedores) y los bloques de caja, stock, cuentas y pedidos según permisos.
 */
export const obtenerDashboard = async (filtro = {}) => {
  const { data } = await axiosClient.get(ENDPOINTS.dashboard, { params: filtro });
  return data.data;
};
