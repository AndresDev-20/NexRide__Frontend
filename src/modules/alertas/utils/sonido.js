/**
 * Sonidos de las alertas, generados con el propio navegador (Web Audio): no hay archivos de audio.
 *
 * Los navegadores no dejan sonar nada hasta que el usuario toca la página por primera vez. Por eso
 * el "motor" de audio se prepara en el primer clic o tecla (prepararSonido) y, si todavía no se
 * puede, el sonido simplemente no sale (la campana y el aviso sí se ven).
 */

let contexto = null;

const obtenerContexto = () => {
  if (contexto) return contexto;
  const Contexto = window.AudioContext || window.webkitAudioContext;
  if (!Contexto) return null;
  contexto = new Contexto();
  return contexto;
};

// Se llama una vez al primer gesto del usuario para "despertar" el audio
export const prepararSonido = () => {
  const ctx = obtenerContexto();
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
};

/**
 * Una nota tipo campanita: tono principal + armónico, que arranca rápido y se apaga despacio.
 * `inicio` en segundos desde ahora.
 */
const nota = (ctx, frecuencia, inicio, duracion, volumen) => {
  const t = ctx.currentTime + inicio;
  const salida = ctx.createGain();
  salida.gain.setValueAtTime(0.0001, t);
  salida.gain.exponentialRampToValueAtTime(volumen, t + 0.015);
  salida.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
  salida.connect(ctx.destination);

  [[frecuencia, 1], [frecuencia * 2.01, 0.25], [frecuencia * 3, 0.08]].forEach(([f, peso]) => {
    const osc = ctx.createOscillator();
    const ganancia = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, t);
    ganancia.gain.value = peso;
    osc.connect(ganancia).connect(salida);
    osc.start(t);
    osc.stop(t + duracion + 0.05);
  });
};

// Melodías por nivel: [frecuencia Hz, inicio s, duración s]
const MELODIAS = {
  // Insistente: tres notas que suben, dos veces
  critica: [[784, 0, 0.35], [988, 0.12, 0.35], [1319, 0.24, 0.6], [784, 0.75, 0.35], [988, 0.87, 0.35], [1319, 0.99, 0.8]],
  // "Ding-dong"
  advertencia: [[1047, 0, 0.7], [784, 0.22, 1]],
  // Un toque suave
  info: [[1175, 0, 0.6]]
};

const VOLUMEN = { critica: 0.22, advertencia: 0.18, info: 0.12 };

export const sonar = (nivel = 'advertencia') => {
  const ctx = obtenerContexto();
  if (!ctx || ctx.state !== 'running') return;
  (MELODIAS[nivel] ?? MELODIAS.advertencia).forEach(([f, inicio, duracion]) => nota(ctx, f, inicio, duracion, VOLUMEN[nivel] ?? 0.18));
};
