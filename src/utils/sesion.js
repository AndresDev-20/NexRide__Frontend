// Guardado del token de sesión en el navegador. Lo usan axiosClient y el AuthContext (Fase 1).

const CLAVE_TOKEN = 'nexride:token';

export const obtenerToken = () => {
  try {
    return localStorage.getItem(CLAVE_TOKEN);
  } catch {
    return null;
  }
};

export const guardarToken = (token) => {
  try {
    localStorage.setItem(CLAVE_TOKEN, token);
  } catch {
    // Navegador sin almacenamiento (modo privado): la sesión dura lo que dure la pestaña
  }
};

export const borrarToken = () => {
  try {
    localStorage.removeItem(CLAVE_TOKEN);
  } catch {
    // Sin almacenamiento disponible: no hay nada que borrar
  }
};
