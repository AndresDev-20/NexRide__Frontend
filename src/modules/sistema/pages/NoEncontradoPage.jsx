import { useNavigate } from 'react-router-dom';
import EmptyState from '../../../components/EmptyState/EmptyState';
import Button from '../../../components/Button/Button';
import './NoEncontradoPage.css';

// Página 404: la ruta no existe
function NoEncontradoPage() {
  const navegar = useNavigate();

  return (
    <div className="no-encontrado-page">
      <p className="no-encontrado-page__code">404</p>
      <EmptyState
        icono="alert-triangle"
        titulo="Esta página no existe"
        descripcion="Puede que la dirección esté mal escrita o que el módulo aún no esté disponible."
        accion={<Button icono="home" onClick={() => navegar('/')}>Ir al inicio</Button>}
      />
    </div>
  );
}

export default NoEncontradoPage;
