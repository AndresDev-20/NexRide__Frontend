import { cx } from '../../utils/clases';
import './Logo.css';

/**
 * Logo de NexRide: ícono + nombre.
 *   <Logo />                  → ícono y nombre
 *   <Logo soloIcono />        → sidebar colapsado
 *   <Logo tamano="lg" lema /> → pantalla de login, con "Gestión inteligente de repuestos"
 */
function Logo({ soloIcono = false, tamano = 'md', lema = false, className }) {
  return (
    <span className={cx('logo', `logo--${tamano}`, soloIcono && 'logo--icon-only', className)}>
      <img src="/nexride_v3_icono.png" alt={soloIcono ? 'NexRide' : ''} className="logo__icon" width="40" height="40" />
      {!soloIcono && (
        <span className="logo__text">
          <span className="logo__wordmark">
            <span className="logo__nex">NEX</span>
            <span className="logo__ride">RIDE</span>
          </span>
          {lema && <span className="logo__tagline">Gestión inteligente de repuestos</span>}
        </span>
      )}
    </span>
  );
}

export default Logo;
