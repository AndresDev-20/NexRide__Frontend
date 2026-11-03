import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Tabs from '../../../components/Tabs/Tabs';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import Badge from '../../../components/Badge/Badge';
import AparienciaAjustes from '../../../components/AparienciaAjustes/AparienciaAjustes';
import NegocioTab from '../components/NegocioTab/NegocioTab';
import ComprobantesTab from '../components/ComprobantesTab/ComprobantesTab';
import CajaTab from '../components/CajaTab/CajaTab';
import MetodosPagoTab from '../components/MetodosPagoTab/MetodosPagoTab';
import { obtenerConfiguracion } from '../services/configuracion.service';
import { usePermiso } from '../../../hooks/usePermiso';
import { PERMISOS } from '../../../utils/permisos';
import './ConfiguracionPage.css';

const PESTANAS = [
  { id: 'negocio', etiqueta: 'Negocio', icono: 'store' },
  { id: 'comprobantes', etiqueta: 'Comprobantes', icono: 'receipt' },
  { id: 'caja', etiqueta: 'Caja', icono: 'wallet' },
  { id: 'metodos-pago', etiqueta: 'Métodos de pago', icono: 'credit-card' },
  { id: 'apariencia', etiqueta: 'Apariencia', icono: 'sparkles' }
];

/**
 * Configuración del negocio en pestañas. La pestaña activa va en la URL (?tab=caja).
 * Todas las pestañas quedan montadas (solo se ocultan), así los cambios sin guardar no se
 * pierden al cambiar de pestaña; un punto en la pestaña avisa que falta guardar.
 * Sin el permiso configuracion.editar todo se ve en solo lectura.
 */
function ConfiguracionPage() {
  const [parametros, setParametros] = useSearchParams();
  const soloLectura = !usePermiso(PERMISOS.CONFIGURACION_EDITAR);
  const [estado, setEstado] = useState({ cargando: true, configuracion: null, error: null });
  const [pendientes, setPendientes] = useState({});
  const [intento, setIntento] = useState(0);

  const activa = PESTANAS.some((p) => p.id === parametros.get('tab')) ? parametros.get('tab') : 'negocio';
  const cambiarPestana = (id) => setParametros({ tab: id }, { replace: true });

  useEffect(() => {
    let vigente = true;
    obtenerConfiguracion()
      .then((configuracion) => vigente && setEstado({ cargando: false, configuracion, error: null }))
      .catch((error) => vigente && setEstado({ cargando: false, configuracion: null, error }));
    return () => {
      vigente = false;
    };
  }, [intento]);

  const alGuardar = useCallback((configuracion) => setEstado((actual) => ({ ...actual, configuracion })), []);

  // Una función estable por pestaña para que cada formulario avise si tiene cambios
  const [avisos] = useState(() => Object.fromEntries(PESTANAS.map(({ id }) => [
    id,
    (pendiente) => setPendientes((actual) => (actual[id] === pendiente ? actual : { ...actual, [id]: pendiente }))
  ])));

  const { cargando, configuracion, error } = estado;
  const pestanas = PESTANAS.map((p) => ({ ...p, pendiente: Boolean(pendientes[p.id]) }));
  const props = { configuracion, soloLectura, onGuardado: alGuardar };

  return (
    <div className="configuracion-page">
      <PageHeader
        titulo="Configuración"
        descripcion="Datos del negocio y preferencias del sistema"
        acciones={soloLectura && <Badge variante="neutral" icono="lock">Solo lectura</Badge>}
      />

      <Tabs pestanas={pestanas} activa={activa} onCambiar={cambiarPestana} className="configuracion-page__tabs" />

      <Card className="configuracion-page__card">
        {error ? (
          <EmptyState variante="error" descripcion={error.message} onReintentar={() => { setEstado({ cargando: true, configuracion: null, error: null }); setIntento((n) => n + 1); }} />
        ) : cargando ? (
          <div className="configuracion-page__skeleton">
            <Skeleton ancho="40%" alto="1.5rem" />
            <Skeleton forma="rectangulo" alto="3rem" />
            <Skeleton forma="rectangulo" alto="3rem" />
            <Skeleton forma="rectangulo" alto="8rem" />
          </div>
        ) : (
          <>
            <div role="tabpanel" id="panel-negocio" aria-labelledby="tab-negocio" hidden={activa !== 'negocio'}>
              <NegocioTab {...props} onPendiente={avisos.negocio} />
            </div>
            <div role="tabpanel" id="panel-comprobantes" aria-labelledby="tab-comprobantes" hidden={activa !== 'comprobantes'}>
              <ComprobantesTab {...props} onPendiente={avisos.comprobantes} />
            </div>
            <div role="tabpanel" id="panel-caja" aria-labelledby="tab-caja" hidden={activa !== 'caja'}>
              <CajaTab {...props} onPendiente={avisos.caja} />
            </div>
            <div role="tabpanel" id="panel-metodos-pago" aria-labelledby="tab-metodos-pago" hidden={activa !== 'metodos-pago'}>
              <MetodosPagoTab soloLectura={soloLectura} />
            </div>
            <div role="tabpanel" id="panel-apariencia" aria-labelledby="tab-apariencia" hidden={activa !== 'apariencia'}>
              <p className="configuracion-page__hint">La apariencia es de cada equipo: se guarda en este navegador y no afecta a los demás usuarios.</p>
              <AparienciaAjustes />
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

export default ConfiguracionPage;
