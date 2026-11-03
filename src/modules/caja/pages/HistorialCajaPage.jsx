import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Tabs from '../../../components/Tabs/Tabs';
import Input from '../../../components/Input/Input';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Pagination from '../../../components/Pagination/Pagination';
import CuadreCaja from '../components/CuadreCaja/CuadreCaja';
import TablaTurnos from '../components/TablaTurnos/TablaTurnos';
import { listarTurnos } from '../services/caja.service';
import { useListado } from '../../../hooks/useListado';
import './HistorialCajaPage.css';

const PESTANAS = [
  { id: 'cuadre', etiqueta: 'Cuadre', icono: 'chart' },
  { id: 'turnos', etiqueta: 'Turnos', icono: 'history' }
];

/**
 * Historial de caja: cuadre por día, mes o año (con Excel) y lista de todos los turnos con
 * filtros. La pestaña y el estado van en la URL: /caja/historial?vista=turnos&estado=cerrado
 */
function HistorialCajaPage() {
  const [parametros, setParametros] = useSearchParams();
  const estadoUrl = parametros.get('estado') || '';
  const vista = parametros.get('vista') || (estadoUrl ? 'turnos' : 'cuadre');
  const [filtros, setFiltros] = useState({ estado: estadoUrl, desde: '', hasta: '', page: 1 });
  const { datos, meta, cargando, error, recargar } = useListado(listarTurnos, filtros);

  const cambiarVista = (nueva) => setParametros((p) => {
    const siguiente = new URLSearchParams(p);
    siguiente.set('vista', nueva);
    return siguiente;
  }, { replace: true });
  const filtrar = (cambios) => setFiltros((f) => ({ ...f, ...cambios, page: 1 }));

  return (
    <div className="historial-caja">
      <PageHeader titulo="Historial de caja" descripcion="Cuadres por periodo y todos los turnos" volverA="/caja" />
      <Tabs pestanas={PESTANAS} activa={vista} onCambiar={cambiarVista} />

      <div role="tabpanel" id="panel-cuadre" aria-labelledby="tab-cuadre" hidden={vista !== 'cuadre'}>
        {vista === 'cuadre' && <CuadreCaja />}
      </div>

      <div role="tabpanel" id="panel-turnos" aria-labelledby="tab-turnos" hidden={vista !== 'turnos'} className="historial-caja__turnos">
        <div className="historial-caja__filtros">
          <SegmentedControl
            etiqueta="Estado"
            valor={filtros.estado}
            onCambiar={(estado) => filtrar({ estado })}
            opciones={[
              { valor: '', etiqueta: 'Todos' },
              { valor: 'abierto', etiqueta: 'Abierto' },
              { valor: 'cerrado', etiqueta: 'Por confirmar' },
              { valor: 'confirmado', etiqueta: 'Confirmados' }
            ]}
          />
          <Input etiqueta="Desde" type="date" value={filtros.desde} max={filtros.hasta || undefined} onChange={(e) => filtrar({ desde: e.target.value })} />
          <Input etiqueta="Hasta" type="date" value={filtros.hasta} min={filtros.desde || undefined} onChange={(e) => filtrar({ hasta: e.target.value })} />
        </div>
        <TablaTurnos turnos={datos} cargando={cargando} error={error} onReintentar={recargar} />
        <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />
      </div>
    </div>
  );
}

export default HistorialCajaPage;
