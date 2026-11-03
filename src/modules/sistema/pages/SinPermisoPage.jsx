import { useNavigate } from 'react-router-dom';
import EmptyState from '../../../components/EmptyState/EmptyState';
import Button from '../../../components/Button/Button';
import './NoEncontradoPage.css';

// Página 403: la persona tiene sesión pero su rol no tiene permiso para esta pantalla
function SinPermisoPage() {
  const navegar = useNavigate();

  return (
    <div className="no-encontrado-page">
      <p className="no-encontrado-page__code">403</p>
      <EmptyState
        icono="shield"
        titulo="No tienes permiso para ver esta página"
        descripcion="Si necesitas acceso, pídele al administrador que lo agregue a tu rol."
        accion={<Button icono="home" onClick={() => navegar('/')}>Ir al inicio</Button>}
      />
    </div>
  );
}

export default SinPermisoPage;
