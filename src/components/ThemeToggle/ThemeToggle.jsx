import Icon from '../Icon/Icon';
import { useTheme } from '../../hooks/useTheme';
import { cx } from '../../utils/clases';
import './ThemeToggle.css';

// Botón de cambio de tema: el sol y la luna giran y se cruzan al cambiar
function ThemeToggle({ className }) {
  const { esOscuro, alternarTema } = useTheme();

  return (
    <button
      type="button"
      className={cx('theme-toggle', esOscuro ? 'theme-toggle--dark' : 'theme-toggle--light', className)}
      onClick={alternarTema}
      aria-label={esOscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      title={esOscuro ? 'Tema claro' : 'Tema oscuro'}
    >
      <Icon nombre="sun" tamano={20} className="theme-toggle__icon theme-toggle__icon--sun" />
      <Icon nombre="moon" tamano={20} className="theme-toggle__icon theme-toggle__icon--moon" />
    </button>
  );
}

export default ThemeToggle;
