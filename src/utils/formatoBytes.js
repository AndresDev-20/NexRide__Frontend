// Bytes en texto corto en español: 1536 → "1,5 KB", 2_400_000_000 → "2,24 GB" (base 1024)
const UNIDADES = ['B', 'KB', 'MB', 'GB', 'TB'];

export const formatoBytes = (bytes, decimales = 1) => {
  const valor = Number(bytes) || 0;
  if (valor <= 0) return '0 B';
  const i = Math.min(UNIDADES.length - 1, Math.floor(Math.log(valor) / Math.log(1024)));
  const numero = valor / 1024 ** i;
  return `${numero.toLocaleString('es-CO', { maximumFractionDigits: i === 0 ? 0 : decimales })} ${UNIDADES[i]}`;
};

// Porcentaje entero de `parte` sobre `total` (0 si no hay total)
export const porcentaje = (parte, total) => (total ? Math.min(100, Math.round((Number(parte) / Number(total)) * 100)) : 0);
