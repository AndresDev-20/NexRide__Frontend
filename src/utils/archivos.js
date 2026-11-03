// Archivos que sirve el backend (logo, avatares, imágenes de productos).
// La API devuelve rutas como "/uploads/logos/abc.png"; aquí se les antepone el origen del backend.

const ORIGEN_API = (() => {
  try {
    return new URL(import.meta.env.VITE_API_URL).origin;
  } catch {
    return '';
  }
})();

// "/uploads/logos/abc.png" → "http://localhost:4000/uploads/logos/abc.png"
export const urlArchivo = (ruta) => {
  if (!ruta) return null;
  if (/^https?:\/\//.test(ruta)) return ruta;
  return `${ORIGEN_API}${ruta}`;
};

export const TIPOS_IMAGEN = ['image/png', 'image/jpeg', 'image/webp'];
