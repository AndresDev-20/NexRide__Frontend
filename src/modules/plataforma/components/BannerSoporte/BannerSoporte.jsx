import { useEffect, useState } from 'react';
import Icon from '../../../../components/Icon/Icon';
import Button from '../../../../components/Button/Button';
import { useAuth } from '../../../../hooks/useAuth';
import { useToast } from '../../../../hooks/useToast';
import { cx } from '../../../../utils/clases';
import './BannerSoporte.css';

// Segundos que faltan como mm:ss (o h:mm:ss)
const reloj = (segundos) => {
  const h = Math.floor(segundos / 3600);
  const m = String(Math.floor((segundos % 3600) / 60)).padStart(h ? 2 : 1, '0');
  const s = String(segundos % 60).padStart(2, '0');
  return h ? `${h}:${m}:${s}` : `${m}:${s}`;
};

const restantes = (venceEn) => Math.max(0, Math.round((new Date(venceEn) - Date.now()) / 1000));

/**
 * Aviso fijo arriba mientras el superadmin está en modo soporte dentro de un almacén:
 * en qué almacén está, cuánto tiempo le queda y el botón para salir.
 * Al llegar a cero sale solo y vuelve al panel de Nexoon. En los últimos 5 minutos se pone en alerta.
 */
function BannerSoporte() {
  const { soporte, empresa, salirSoporte } = useAuth();
  const toast = useToast();
  const venceEn = soporte?.sesion.venceEn;
  const [segundos, setSegundos] = useState(() => (venceEn ? restantes(venceEn) : 0));
  const [saliendo, setSaliendo] = useState(false);

  useEffect(() => {
    if (!venceEn) return undefined;
    const intervalo = setInterval(() => {
      const quedan = restantes(venceEn);
      setSegundos(quedan);
      if (quedan === 0) {
        clearInterval(intervalo);
        salirSoporte().catch(() => {});
        toast.aviso('Se acabó el tiempo del modo soporte', { titulo: 'Volviste al panel de Nexoon' });
      }
    }, 1000);
    return () => clearInterval(intervalo);
  }, [venceEn, salirSoporte, toast]);

  if (!soporte) return null;

  const salir = async () => {
    setSaliendo(true);
    try {
      await salirSoporte();
      toast.info('Saliste del modo soporte');
    } catch (err) {
      toast.error(err.message);
      setSaliendo(false);
    }
  };

  return (
    <div className={cx('banner-soporte', segundos <= 300 && 'banner-soporte--pocos')} role="status">
      <span className="banner-soporte__texto">
        <Icon nombre="shield" tamano={18} />
        <span>
          Modo soporte en <strong>{empresa?.nombre}</strong>
          <span className="banner-soporte__motivo"> · {soporte.sesion.motivo}</span>
        </span>
      </span>
      <span className="banner-soporte__fin">
        <span className="banner-soporte__reloj tabular" aria-label={`Quedan ${reloj(segundos)}`}>
          <Icon nombre="clock" tamano={16} />
          {reloj(segundos)}
        </span>
        <Button tamano="sm" variante="secondary" icono="logout" cargando={saliendo} onClick={salir}>Salir</Button>
      </span>
    </div>
  );
}

export default BannerSoporte;
