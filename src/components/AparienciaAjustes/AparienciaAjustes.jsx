import OptionCard from '../OptionCard/OptionCard';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import Badge from '../Badge/Badge';
import Button from '../Button/Button';
import { useTheme } from '../../hooks/useTheme';
import { TAMANOS_LETRA } from '../../utils/tema';
import { formatoMoneda } from '../../utils/formatoMoneda';
import { cx } from '../../utils/clases';
import './AparienciaAjustes.css';

/**
 * Tema (claro u oscuro) y tamaño de letra, con vista previa en vivo.
 * Es una preferencia de cada equipo: se guarda en el navegador, no en el servidor.
 * Se usa en Configuración → Apariencia y en Mi perfil.
 */
function AparienciaAjustes({ className }) {
  const { tema, setTema, tamanoLetra, setTamanoLetra } = useTheme();

  return (
    <div className={cx('apariencia', className)}>
      <section className="apariencia__section">
        <div className="apariencia__heading">
          <h3 className="apariencia__title">Tema</h3>
          <ThemeToggle />
        </div>
        <div className="apariencia__themes" role="radiogroup" aria-label="Tema">
          <OptionCard
            name="tema"
            value="dark"
            checked={tema === 'dark'}
            onChange={() => setTema('dark')}
            titulo="Oscuro"
            descripcion="Azul noche, ideal para el almacén"
            icono="moon"
          >
            <span className="apariencia__mini apariencia__mini--dark" aria-hidden="true">
              <span /><span /><span />
            </span>
          </OptionCard>
          <OptionCard
            name="tema"
            value="light"
            checked={tema === 'light'}
            onChange={() => setTema('light')}
            titulo="Claro"
            descripcion="Fondo blanco, para lugares con mucha luz"
            icono="sun"
          >
            <span className="apariencia__mini apariencia__mini--light" aria-hidden="true">
              <span /><span /><span />
            </span>
          </OptionCard>
        </div>
      </section>

      <section className="apariencia__section">
        <h3 className="apariencia__title">Tamaño de letra</h3>
        <div className="apariencia__sizes" role="radiogroup" aria-label="Tamaño de letra">
          {Object.entries(TAMANOS_LETRA).map(([clave, { etiqueta, escala }]) => (
            <button
              key={clave}
              type="button"
              role="radio"
              aria-checked={tamanoLetra === clave}
              className={cx('apariencia__size', tamanoLetra === clave && 'apariencia__size--active')}
              onClick={() => setTamanoLetra(clave)}
            >
              <span className="apariencia__size-sample" style={{ fontSize: `${escala * 1.25}rem` }}>Aa</span>
              {etiqueta}
            </button>
          ))}
        </div>
      </section>

      <section className="apariencia__section">
        <h3 className="apariencia__title">Vista previa</h3>
        <div className="apariencia__preview">
          <div className="apariencia__preview-row">
            <span>
              <strong>Pastillas de freno AKT</strong>
              <small>Ref. PF-125-AKT</small>
            </span>
            <span className="apariencia__preview-price tabular">{formatoMoneda(38000)}</span>
          </div>
          <div className="apariencia__preview-row">
            <Badge variante="success" punto>Disponible</Badge>
            <Badge variante="warning" pulso>Stock bajo</Badge>
          </div>
          <Button tamano="sm" icono="cart" tabIndex={-1}>Agregar a la venta</Button>
        </div>
      </section>
    </div>
  );
}

export default AparienciaAjustes;
