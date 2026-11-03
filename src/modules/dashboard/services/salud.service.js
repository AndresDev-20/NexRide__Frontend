import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

/**
 * Estado del servidor y de la base de datos.
 * Si MySQL está caído la API responde 503 con los datos igual: se devuelven para mostrarlos.
 */
export const obtenerSalud = async () => {
  try {
    const { data } = await axiosClient.get(ENDPOINTS.salud);
    return data.data;
  } catch (error) {
    if (error.status === 503 && error.data) return error.data;
    throw error;
  }
};
