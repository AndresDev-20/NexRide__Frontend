// Formato de pesos colombianos: 1250000 → "$ 1.250.000"

const formatoCOP = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

const formatoEntero = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });

const aNumero = (valor) => {
  const numero = Number(valor);
  return Number.isFinite(numero) ? numero : 0;
};

// Intl usa un espacio que no se parte entre "$" y el número; se deja así para que no se separe en dos líneas
export const formatoMoneda = (valor) => formatoCOP.format(aNumero(valor));

// Cantidades y conteos: 1500 → "1.500"
export const formatoNumero = (valor) => formatoEntero.format(aNumero(valor));

// Porcentajes: 12.5 → "12,5 %"
export const formatoPorcentaje = (valor, decimales = 1) =>
  `${aNumero(valor).toLocaleString('es-CO', { maximumFractionDigits: decimales })} %`;
