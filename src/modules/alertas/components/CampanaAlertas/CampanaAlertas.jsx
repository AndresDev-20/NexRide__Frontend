import { useState } from 'react';
import Icon from '../../../../components/Icon/Icon';
import BandejaAlertas from '../BandejaAlertas/BandejaAlertas';
import { useAlertas } from '../../hooks/useAlertas';
import { useAuth } from '../../../../hooks/useAuth';
import { cx } from '../../../../utils/clases';
import './CampanaAlertas.css';

/**
 * La campana de la barra superior. Muestra cuántas alertas no se han leído, timbra cuando llega
 * algo nuevo y, si hay alertas críticas sin leer, lanza ondas rojas. Al tocarla abre la bandeja.
 */
function CampanaAlertas() {
  const { usuario } = useAuth();
  const alertas = useAlertas(usuario?.id);
  const [abierta, setAbierta] = useState(false);
  const { noLeidas, criticasNoLeidas, timbre } = alertas;

  const etiqueta = noLeidas
    ? `Alertas: ${noLeidas} sin leer${criticasNoLeidas ? `, ${criticasNoLeidas} críticas` : ''}`
    : 'Alertas: todo en orden';

  return (
    <>
      <button
        type="button"
        className={cx(
          'campana-alertas',
          noLeidas > 0 && 'campana-alertas--pendientes',
          criticasNoLeidas > 0 && 'campana-alertas--critica',
          abierta && 'campana-alertas--abierta'
        )}
        onClick={() => setAbierta((a) => !a)}
        aria-label={etiqueta}
        aria-haspopup="dialog"
        aria-expanded={abierta}
        title={etiqueta}
      >
        {criticasNoLeidas > 0 && (
          <>
            <span className="campana-alertas__onda" aria-hidden="true" />
            <span className="campana-alertas__onda campana-alertas__onda--segunda" aria-hidden="true" />
          </>
        )}
        {/* La clave cambia con cada timbre: así la animación vuelve a empezar */}
        <span key={timbre} className={cx('campana-alertas__icono', timbre > 0 && 'campana-alertas__icono--timbrando')}>
          <Icon nombre="bell" tamano={21} />
        </span>
        {noLeidas > 0 && (
          <span key={noLeidas} className="campana-alertas__numero tabular" aria-hidden="true">
            {noLeidas > 99 ? '99+' : noLeidas}
          </span>
        )}
      </button>

      <BandejaAlertas abierta={abierta} onCerrar={() => setAbierta(false)} {...alertas} />
    </>
  );
}

export default CampanaAlertas;
