import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

// { alertas: [{ id, tipo, modulo, nivel, titulo, mensaje, monto?, fecha?, enlace }], totales, generadoEn }
export const obtenerAlertas = async () => (await axiosClient.get(ENDPOINTS.alertas)).data.data;
