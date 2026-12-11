import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import SearchBar from '../../../components/SearchBar/SearchBar';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import Badge from '../../../components/Badge/Badge';
import { listarSoporte } from '../services/plataforma.service';
import { useListado } from '../../../hooks/useListado';
import { formatearFechaHora } from '../../../utils/fechas';
import { formatoNumero } from '../../../utils/formatoMoneda';
import './SoportePage.css';

const CIERRE = { manual: 'Salió', vencida: 'Se acabó el tiempo', nueva: 'Abrió otra' };

// Minutos entre dos fechas (lo que duró la sesión)
const duracion = (s) => {
  const fin = s.cerradaEn ? new Date(s.cerradaEn) : new Date(Math.min(Date.now(), new Date(s.venceEn)));
  return Math.max(1, Math.round((fin - new Date(s.iniciaEn)) / 60000));
};

/**
 * Historial del modo soporte: quién de Nexoon entró a qué almacén, por qué, cuánto
 * tiempo y cuántas acciones hizo (el detalle de cada acción está en la auditoría del almacén).
 */
function SoportePage() {
  const [filtros, setFiltros] = useState({ q: '', page: 1 });
  const { datos, meta, cargando, error, recargar } = useListado(listarSoporte, filtros);
  const buscar = useCallback((q) => setFiltros({ q, page: 1 }), []);

  const columnas = [
    {
      clave: 'empresa',
      titulo: 'Almacén',
      principal: true,
      render: (s) => (s.empresa
        ? <Link to={`/plataforma/empresas/${s.empresa.uuid}`} className="soporte-nexoon__enlace" onClick={(e) => e.stopPropagation()}>{s.empresa.nombre}</Link>
        : '—')
    },
    { clave: 'motivo', titulo: 'Motivo', render: (s) => <span className="soporte-nexoon__motivo">{s.motivo}</span> },
    { clave: 'usuario', titulo: 'Quién', ocultarEnMovil: true, render: (s) => s.usuario?.nombre ?? '—' },
    { clave: 'iniciaEn', titulo: 'Inicio', render: (s) => formatearFechaHora(s.iniciaEn) },
    { clave: 'duracion', titulo: 'Duración', alinear: 'derecha', ocultarEnMovil: true, render: (s) => `${duracion(s)} min` },
    { clave: 'acciones', titulo: 'Acciones', alinear: 'derecha', render: (s) => formatoNumero(s.acciones) },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (s) => (s.vigente
        ? <Badge variante="info" punto pulso>Abierta</Badge>
        : <Badge>{CIERRE[s.motivoCierre] ?? 'Cerrada'}</Badge>)
    }
  ];

  return (
    <div className="soporte-nexoon">
      <PageHeader
        titulo="Soporte"
        descripcion="Cada vez que alguien de Nexoon entró a un almacén. Lo que hizo adentro está en la auditoría de ese almacén."
      />
      <SearchBar placeholder="Buscar por motivo" onBuscar={buscar} />
      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        vacio={filtros.q
          ? { titulo: 'Sin resultados', descripcion: 'Ninguna sesión coincide con la búsqueda' }
          : { titulo: 'Aún no hay sesiones de soporte', descripcion: 'Entra a un almacén desde su detalle con "Entrar en modo soporte"' }}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((actual) => ({ ...actual, page }))} />
    </div>
  );
}

export default SoportePage;
