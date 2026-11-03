import axiosClient from '../api/axiosClient';

// Lee el nombre del archivo del encabezado Content-Disposition: attachment; filename="inventario.xlsx"
const nombreDesdeEncabezado = (encabezado) => encabezado?.match(/filename="?([^";]+)"?/i)?.[1];

// Hace que el navegador descargue un Blob con el nombre indicado
export const guardarBlob = (blob, nombre) => {
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  // Se libera un momento después, cuando el navegador ya tomó el archivo
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/**
 * Pide un archivo a la API (Excel, PDF) con el token de la sesión y devuelve
 * { blob, nombre }. Si la API responde con error, el cuerpo llega como Blob: se lee para
 * mostrar el mensaje real.
 */
export const obtenerArchivo = async (ruta, params) => {
  try {
    const respuesta = await axiosClient.get(ruta, { params, responseType: 'blob' });
    return { blob: respuesta.data, nombre: nombreDesdeEncabezado(respuesta.headers['content-disposition']) };
  } catch (error) {
    if (error.blob) {
      try {
        const cuerpo = JSON.parse(await error.blob.text());
        throw { ...error, message: cuerpo.message || error.message, errors: cuerpo.errors || [] };
      } catch (leido) {
        if (leido.status) throw leido;
      }
    }
    throw error;
  }
};

/**
 * Descarga un archivo de la API con el token de la sesión.
 *   await descargarArchivo(ENDPOINTS.productosExportar, { estado: 'activos' }, 'inventario.xlsx');
 */
export const descargarArchivo = async (ruta, params, nombrePorDefecto) => {
  const { blob, nombre } = await obtenerArchivo(ruta, params);
  guardarBlob(blob, nombre || nombrePorDefecto);
};
