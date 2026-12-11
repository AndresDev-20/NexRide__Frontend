// Access token de la sesión. Vive SOLO en memoria (nunca en localStorage): si alguien logra
// inyectar código en la página, no encuentra una sesión guardada que robar.
// Al recargar la página se pierde, y el AuthContext pide uno nuevo con la cookie httpOnly
// del refresh token (POST /auth/refresh). Lo usan axiosClient y el AuthContext.

let tokenActual = null;

// Versiones anteriores guardaban el token en localStorage: se borra si quedó ahí
try {
  localStorage.removeItem('nexride:token');
} catch {
  // Navegador sin almacenamiento
}

export const obtenerToken = () => tokenActual;

export const guardarToken = (token) => {
  tokenActual = token || null;
};

export const borrarToken = () => {
  tokenActual = null;
};

// Modo soporte (panel de Nexoon): token aparte para trabajar dentro de un almacén. También vive
// solo en memoria; al recargar, el AuthContext lo recupera con GET /plataforma/soporte/actual.
let tokenSoporte = null;

export const obtenerTokenSoporte = () => tokenSoporte;

export const guardarTokenSoporte = (token) => {
  tokenSoporte = token || null;
};

// Las rutas del panel y de la propia cuenta usan el token de la plataforma; el resto, el de soporte
export const tokenPara = (url = '') => (tokenSoporte && !/^\/?(plataforma|auth)\//.test(url) ? tokenSoporte : tokenActual);
