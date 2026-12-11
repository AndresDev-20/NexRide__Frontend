import { useNavigate } from 'react-router-dom';
import EmptyState from '../../../components/EmptyState/EmptyState';
import Button from '../../../components/Button/Button';
import './NoEncontradoPage.css';

// La pantalla es de un módulo que el plan del almacén no incluye (no es un problema de rol)
function PlanNoIncluyePage({ modulo, plan }) {
  const navegar = useNavigate();

  return (
    <div className="no-encontrado-page">
      <EmptyState
        icono="layers"
        titulo={`Tu plan no incluye ${modulo}`}
        descripcion={`Tu almacén está en el plan ${plan ?? 'actual'}. Para usar ${modulo}, comunícate con NEXOON y te lo activan; tus datos se conservan.`}
        accion={<Button icono="home" onClick={() => navegar('/')}>Ir al inicio</Button>}
      />
    </div>
  );
}

export default PlanNoIncluyePage;
