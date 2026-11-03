// Billetes y monedas colombianos (los mismos que acepta el backend para el conteo de caja)
export const DENOMINACIONES_COP = {
  billetes: [100000, 50000, 20000, 10000, 5000, 2000],
  monedas: [1000, 500, 200, 100, 50]
};

// Total de un conteo por denominaciones: { "50000": 2, "1000": 3 } → 103000
export const totalConteo = (conteo) => Object.entries(conteo).reduce((suma, [valor, cantidad]) => suma + Number(valor) * (Number(cantidad) || 0), 0);
