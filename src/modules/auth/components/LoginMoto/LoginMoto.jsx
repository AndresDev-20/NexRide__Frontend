import { cx } from '../../../../utils/clases';
import './LoginMoto.css';

/**
 * Moto deportiva en SVG (diseño propio de NexRide) que reacciona al login.
 * Estados (prop `estado`), cada uno es un modificador BEM con sus animaciones en LoginMoto.css:
 *   idle    → motor encendido: vibra, ruedas lentas, faro que titila, carretera lenta
 *   typing  → acelera un poco y sale humo del exhosto
 *   loading → acelera fuerte, con líneas de velocidad
 *   success → "la pica": caballito y sale disparada con una estela de luz
 *   error   → derrapa, choca contra un cono, saltan chispas y se sacude
 * Es decorativa: los lectores de pantalla la ignoran (los mensajes están en el formulario).
 */

const RADIO_RIN = 26;

// Puntas de los 5 rayos del rin, repartidos cada 72°
const RAYOS = Array.from({ length: 5 }, (_, i) => {
  const angulo = (i * 72 * Math.PI) / 180;
  return { x: Math.cos(angulo) * RADIO_RIN, y: Math.sin(angulo) * RADIO_RIN };
});

// Una rueda: llanta, rin, rayos (giran) y manzana. `disco` agrega el freno de la rueda delantera
const rueda = (cx, cy, disco = false) => (
  <g className="login-moto__wheel">
    <circle className="login-moto__tire" cx={cx} cy={cy} r="32" />
    <circle className="login-moto__rim" cx={cx} cy={cy} r={RADIO_RIN} />
    <g className="login-moto__spokes" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      {RAYOS.map((p, i) => (
        <line key={i} x1={cx} y1={cy} x2={cx + p.x} y2={cy + p.y} />
      ))}
      <circle className="login-moto__valve" cx={cx + RADIO_RIN - 1} cy={cy} r="2.5" />
    </g>
    {disco && <circle className="login-moto__disc" cx={cx} cy={cy} r="13" />}
    <circle className="login-moto__hub" cx={cx} cy={cy} r="5" />
  </g>
);

function LoginMoto({ estado = 'idle', className }) {
  return (
    <div className={cx('login-moto', `login-moto--${estado}`, className)} aria-hidden="true">
      <svg className="login-moto__svg" viewBox="0 0 400 230" focusable="false">
        <defs>
          <linearGradient id="nx-moto-tanque" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" className="login-moto__stop-tank-a" />
            <stop offset="1" className="login-moto__stop-tank-b" />
          </linearGradient>
          <linearGradient id="nx-moto-faro" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" className="login-moto__stop-beam-a" />
            <stop offset="1" className="login-moto__stop-beam-b" />
          </linearGradient>
          <linearGradient id="nx-moto-estela" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" className="login-moto__stop-trail-a" />
            <stop offset="1" className="login-moto__stop-trail-b" />
          </linearGradient>
        </defs>

        {/* Carretera: las rayas del centro se desplazan para dar sensación de movimiento */}
        <g className="login-moto__road">
          <rect className="login-moto__asphalt" x="0" y="196" width="400" height="34" />
          <rect className="login-moto__edge" x="0" y="196" width="400" height="2" />
          <g className="login-moto__lane">
            {Array.from({ length: 6 }, (_, i) => (
              <rect key={i} x={i * 100} y="212" width="50" height="4" rx="2" />
            ))}
          </g>
        </g>

        {/* Líneas de velocidad (loading) */}
        <g className="login-moto__speed">
          <rect x="10" y="104" width="70" height="3" rx="1.5" />
          <rect x="30" y="126" width="48" height="3" rx="1.5" />
          <rect x="0" y="148" width="62" height="3" rx="1.5" />
          <rect x="24" y="170" width="40" height="3" rx="1.5" />
        </g>

        {/* Cono contra el que choca (error) */}
        <g className="login-moto__cone">
          <path className="login-moto__cone-body" d="M352,148 L338,193 L366,193 Z" />
          <path className="login-moto__cone-stripe" d="M347,164 L357,164 L360,174 L344,174 Z" />
          <rect className="login-moto__cone-base" x="332" y="192" width="40" height="5" rx="2" />
        </g>

        {/* Chispas del choque (error) */}
        <g className="login-moto__sparks">
          <line x1="322" y1="168" x2="336" y2="156" />
          <line x1="324" y1="174" x2="342" y2="172" />
          <line x1="320" y1="180" x2="334" y2="192" />
          <line x1="316" y1="164" x2="318" y2="148" />
          <line x1="314" y1="182" x2="306" y2="196" />
        </g>

        {/* La moto. Tres grupos para combinar movimientos sin que se pisen:
            move (avanzar o chocar) → tilt (caballito) → bike (vibración del motor) */}
        <g className="login-moto__bike-move">
          {/* Estela de luz que deja al salir disparada (success) */}
          <rect className="login-moto__trail" x="-260" y="140" width="360" height="12" rx="6" fill="url(#nx-moto-estela)" />

          <g className="login-moto__bike-tilt">
            <g className="login-moto__bike">
              {/* Haz del faro */}
              <polygon className="login-moto__beam" points="268,82 400,58 400,124 268,96" fill="url(#nx-moto-faro)" />

              {/* Humo del exhosto (typing) */}
              <g className="login-moto__smoke">
                <circle cx="108" cy="134" r="6" />
                <circle cx="108" cy="134" r="5" />
                <circle cx="108" cy="134" r="7" />
              </g>

              {rueda(110, 160)}
              {rueda(290, 160, true)}

              {/* Exhosto */}
              <path className="login-moto__pipe" d="M205,152 C186,170 162,166 150,148" />
              <rect className="login-moto__muffler" x="112" y="127" width="46" height="13" rx="6.5" transform="rotate(-12 135 134)" />
              <circle className="login-moto__muffler-tip" cx="113" cy="137" r="4" />

              {/* Basculante y amortiguador */}
              <path className="login-moto__swingarm" d="M110,160 L178,140" />
              <path className="login-moto__shock" d="M152,146 L166,108" />

              {/* Motor */}
              <rect className="login-moto__engine" x="168" y="114" width="56" height="42" rx="8" />
              <path className="login-moto__fins" d="M175,123 H217 M175,131 H217 M175,139 H217" />
              <circle className="login-moto__engine-cover" cx="186" cy="147" r="7" />

              {/* Chasis multitubular */}
              <path className="login-moto__frame" d="M178,140 L188,96 L250,88 M188,96 L222,136 L246,94 M178,140 L222,136 M178,140 L140,104 M188,96 L140,104" />

              {/* Guardabarros */}
              <path className="login-moto__hugger" d="M84,146 Q110,120 140,132" />
              <path className="login-moto__fender" d="M266,128 Q290,112 316,130" />

              {/* Barras de la suspensión delantera */}
              <path className="login-moto__fork" d="M252,86 L290,160" />
              <path className="login-moto__fork-inner" d="M257,86 L294,154" />

              {/* Sillín, colín y stop */}
              <path className="login-moto__seat" d="M138,98 Q150,90 194,93 L196,103 Q162,108 140,107 Z" />
              <path className="login-moto__tail" d="M104,100 L140,95 L141,107 L118,110 Z" />
              <rect className="login-moto__taillight" x="100" y="99" width="7" height="5" rx="2" />

              {/* Tanque con franja cian */}
              <path className="login-moto__tank" d="M190,94 Q200,70 236,72 Q252,76 256,90 Q232,104 194,104 Z" fill="url(#nx-moto-tanque)" />
              <path className="login-moto__tank-stripe" d="M200,88 Q216,76 242,79" />
              <path className="login-moto__shroud" d="M236,99 L256,95 L246,122 L228,118 Z" />

              {/* Manubrio y espejo */}
              <path className="login-moto__handlebar" d="M250,80 L238,68 L227,66" />
              <path className="login-moto__mirror-arm" d="M240,68 L244,56" />
              <circle className="login-moto__mirror" cx="245" cy="53" r="4" />

              {/* Faro */}
              <circle className="login-moto__headlight" cx="263" cy="89" r="10" />
              <circle className="login-moto__headlight-lens" cx="264" cy="89" r="6" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

export default LoginMoto;
