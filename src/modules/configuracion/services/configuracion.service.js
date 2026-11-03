import axiosClient from '../../../api/axiosClient';
import { ENDPOINTS } from '../../../api/endpoints';

// Nombre y logo del negocio (no necesita sesión)
export const obtenerConfiguracionPublica = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.configuracionPublica);
  return data.data;
};

export const obtenerConfiguracion = async () => {
  const { data } = await axiosClient.get(ENDPOINTS.configuracion);
  return data.data;
};

// Actualiza solo los campos enviados
export const actualizarConfiguracion = async (cambios) => {
  const { data } = await axiosClient.put(ENDPOINTS.configuracion, cambios);
  return data.data;
};

// `alProgresar(porcentaje)` recibe el avance de 0 a 100 mientras se sube
export const subirLogo = async (archivo, alProgresar) => {
  const formulario = new FormData();
  formulario.append('logo', archivo);
  const { data } = await axiosClient.post(ENDPOINTS.configuracionLogo, formulario, {
    onUploadProgress: (evento) => {
      if (evento.total) alProgresar?.(Math.round((evento.loaded / evento.total) * 100));
    }
  });
  return data.data;
};

export const quitarLogo = async () => {
  const { data } = await axiosClient.delete(ENDPOINTS.configuracionLogo);
  return data.data;
};
