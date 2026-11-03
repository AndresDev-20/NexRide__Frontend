import { useNavigate } from 'react-router-dom';
import Table from '../../../../components/Table/Table';
import Badge from '../../../../components/Badge/Badge';
import DiferenciaCaja from '../DiferenciaCaja/DiferenciaCaja';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFechaHora, formatearHora } from '../../../../utils/fechas';

const ESTADOS = {
  abierto: { variante: 'primary', texto: 'Abierto', pulso: true },
  cerrado: { variante: 'warning', texto: 'Por confirmar' },
  confirmado: { variante: 'success', texto: 'Confirmado' }
};

/**
 * Tabla de turnos de caja (historial y cuadre). Al tocar una fila abre el detalle del turno.
 */
function TablaTurnos({ turnos, cargando, error, onReintentar, vacio }) {
  const navegar = useNavigate();

  const columnas = [
    {
      clave: 'apertura',
      titulo: 'Turno',
      principal: true,
      render: (t) => (
        <span className="tabla-turnos__turno">
          <strong>{formatearFechaHora(t.abiertoEn)}{t.cerradoEn ? ` – ${formatearHora(t.cerradoEn)}` : ''}</strong>
          <small>
            {t.aperturaAutomatica ? 'Apertura automática' : `Abrió ${t.abridor?.nombre ?? '—'}`}
            {t.cerradoEn && (t.cierreAutomatico ? ' · Cierre automático' : ` · Cerró ${t.cerrador?.nombre ?? '—'}`)}
          </small>
        </span>
      )
    },
    { clave: 'ventas', titulo: 'Ventas efectivo', alinear: 'derecha', ocultarEnMovil: true, render: (t) => <span className="tabular">{formatoMoneda(t.ventasEfectivo)}</span> },
    { clave: 'esperado', titulo: 'Esperado', alinear: 'derecha', render: (t) => <span className="tabular">{formatoMoneda(t.montoEsperado)}</span> },
    {
      clave: 'contado',
      titulo: 'Contado',
      alinear: 'derecha',
      ocultarEnMovil: true,
      render: (t) => (t.pendienteConteo ? <Badge variante="warning">Falta conteo</Badge> : <span className="tabular">{t.montoContado !== null && t.montoContado !== undefined ? formatoMoneda(t.montoContado) : '—'}</span>)
    },
    { clave: 'diferencia', titulo: 'Diferencia', alinear: 'derecha', render: (t) => (t.estado === 'abierto' || t.pendienteConteo ? '—' : <DiferenciaCaja valor={t.diferencia} />) },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (t) => {
        const e = ESTADOS[t.estado];
        return <Badge variante={e.variante} punto pulso={e.pulso}>{e.texto}</Badge>;
      }
    }
  ];

  return (
    <Table
      columnas={columnas}
      datos={turnos}
      cargando={cargando}
      error={error}
      onReintentar={onReintentar}
      onFilaClick={(t) => navegar(`/caja/turnos/${t.id}`)}
      vacio={vacio ?? { icono: 'wallet', titulo: 'Sin turnos', descripcion: 'No hay turnos de caja en este periodo' }}
    />
  );
}

export default TablaTurnos;
