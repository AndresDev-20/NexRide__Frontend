/**
 * Cómo se reparte un abono general entre las cuentas del cliente: igual que el backend,
 * primero la que vence antes. Sirve para mostrar la vista previa antes de registrar.
 * Devuelve [{ cuenta, abono, saldoDespues }] solo de las cuentas que reciben algo.
 */
export const repartirAbono = (cuentas, valor) => {
  const ordenadas = [...cuentas].sort((a, b) => a.fechaVencimiento.localeCompare(b.fechaVencimiento) || a.id - b.id);
  let restante = Math.max(0, Number(valor) || 0);
  const reparto = [];
  ordenadas.forEach((cuenta) => {
    if (restante <= 0) return;
    const abono = Math.min(restante, cuenta.saldo);
    reparto.push({ cuenta, abono, saldoDespues: cuenta.saldo - abono });
    restante -= abono;
  });
  return reparto;
};
