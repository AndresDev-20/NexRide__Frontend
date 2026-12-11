import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import Badge from '../../../components/Badge/Badge';
import Icon from '../../../components/Icon/Icon';
import Dropdown from '../../../components/Dropdown/Dropdown';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import EmpresaFormModal from '../components/EmpresaFormModal';
import ClaveTemporalModal from '../components/ClaveTemporalModal';
import MotivoModal from '../components/MotivoModal';
import UsoTexto from '../components/UsoTexto';
import { listarEmpresas, listarPlanes, suspenderEmpresa, reactivarEmpresa } from '../services/plataforma.service';
import { useListado } from '../../../hooks/useListado';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { haceCuanto } from '../../../utils/fechas';
import { urlArchivo } from '../../../utils/archivos';
import './EmpresasPage.css';

const ESTADOS = [
  { valor: '', etiqueta: 'Todos' },
  { valor: 'activa', etiqueta: 'Activos' },
  { valor: 'suspendida', etiqueta: 'Suspendidos', icono: 'lock' }
];

/**
 * Los almacenes (clientes) de NexRide: plan, uso contra los límites del plan, espacio que
 * ocupan y estado. El menú ⋯ de cada fila: ver detalle, entrar en modo soporte, suspender o
 * reactivar. No muestra ventas ni datos del negocio del cliente.
 */
function EmpresasPage() {
  const navegar = useNavigate();
  const [params] = useSearchParams();
  const { entrarSoporte } = useAuth();
  const toast = useToast();
  const [filtros, setFiltros] = useState({ q: '', estado: params.get('estado') ?? '', page: 1 });
  const [planes, setPlanes] = useState([]);
  // { tipo: 'crear' | 'soporte' | 'suspender' | 'reactivar', empresa, apertura }
  const [dialogo, setDialogo] = useState({ tipo: null, empresa: null, apertura: 0 });
  const [creado, setCreado] = useState(null);
  const [procesando, setProcesando] = useState(false);

  const { datos, meta, cargando, error, recargar, reemplazar } = useListado(listarEmpresas, filtros);

  useEffect(() => {
    listarPlanes().then(setPlanes).catch(() => setPlanes([]));
  }, []);

  const buscar = useCallback((q) => setFiltros((actual) => ({ ...actual, q, page: 1 })), []);
  const abrir = (tipo, empresa = null) => setDialogo({ tipo, empresa, apertura: Date.now() });
  const cerrar = () => setDialogo((actual) => ({ ...actual, tipo: null }));

  const alCrear = ({ empresa, admin }) => {
    cerrar();
    recargar();
    // Si el administrador ya existía, no hay contraseña nueva que mostrar
    if (admin?.passwordTemporal) setCreado({ nombre: empresa.administrador?.nombre, ...admin, empresa });
    else navegar(`/plataforma/empresas/${empresa.uuid}`);
  };

  const reactivar = async () => {
    setProcesando(true);
    try {
      reemplazar(await reactivarEmpresa(dialogo.empresa.uuid));
      toast.exito(`${dialogo.empresa.nombre} está activo de nuevo`);
      cerrar();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(false);
    }
  };

  const columnas = [
    {
      clave: 'nombre',
      titulo: 'Almacén',
      principal: true,
      render: (e) => (
        <span className="empresas-nexoon__almacen">
          {e.logoUrl
            ? <img src={urlArchivo(e.logoUrl)} alt="" className="empresas-nexoon__logo" />
            : <span className="empresas-nexoon__logo empresas-nexoon__logo--icono"><Icon nombre="store" tamano={18} /></span>}
          <span className="empresas-nexoon__nombre">
            <strong>{e.nombre}</strong>
            <small>{e.nit ? `NIT ${e.nit}` : 'Sin NIT'}</small>
          </span>
        </span>
      )
    },
    { clave: 'plan', titulo: 'Plan', render: (e) => e.plan?.nombre ?? '—' },
    {
      clave: 'uso',
      titulo: 'Uso',
      render: (e) => <UsoTexto uso={e.uso} limites={e.plan?.limites} espacio={e.espacio} />
    },
    {
      clave: 'ultimaActividad',
      titulo: 'Última actividad',
      soloMonitor: true,
      render: (e) => <span className="empresas-nexoon__muted">{e.ultimaActividad ? haceCuanto(e.ultimaActividad) : 'Nunca'}</span>
    },
    {
      clave: 'estado',
      titulo: 'Estado',
      render: (e) => (
        <Badge variante={e.estado === 'activa' ? 'success' : 'danger'} punto>
          {e.estado === 'activa' ? 'Activo' : 'Suspendido'}
        </Badge>
      )
    },
    {
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (e) => (
        <span onClick={(ev) => ev.stopPropagation()} className="empresas-nexoon__menu">
          <Dropdown
            disparador={(props) => (
              <Button variante="ghost" tamano="sm" soloIcono icono="sliders" aria-label={`Acciones de ${e.nombre}`} title="Acciones" {...props} />
            )}
            opciones={[
              { etiqueta: 'Ver detalle', icono: 'eye', onClick: () => navegar(`/plataforma/empresas/${e.uuid}`) },
              ...(e.estado === 'activa' ? [{ etiqueta: 'Entrar en modo soporte', icono: 'shield', onClick: () => abrir('soporte', e) }] : []),
              { separador: true },
              e.estado === 'activa'
                ? { etiqueta: 'Suspender', icono: 'lock', peligro: true, onClick: () => abrir('suspender', e) }
                : { etiqueta: 'Reactivar', icono: 'refresh', onClick: () => abrir('reactivar', e) }
            ]}
          />
        </span>
      )
    }
  ];

  const hayFiltros = filtros.q || filtros.estado;

  return (
    <div className="empresas-nexoon">
      <PageHeader
        titulo="Almacenes"
        descripcion="Clientes de NexRide: plan, uso y estado. Solo lo ve el equipo de Nexoon."
        acciones={<Button icono="plus" onClick={() => abrir('crear')}>Nuevo almacén</Button>}
      />

      <div className="empresas-nexoon__filtros">
        <SearchBar placeholder="Buscar por nombre, NIT o razón social" onBuscar={buscar} className="empresas-nexoon__buscar" />
        <SegmentedControl
          etiqueta="Estado"
          opciones={ESTADOS}
          valor={filtros.estado}
          onCambiar={(estado) => setFiltros((actual) => ({ ...actual, estado, page: 1 }))}
        />
      </div>

      <Table
        columnas={columnas}
        datos={datos}
        claveFila="uuid"
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={(e) => navegar(`/plataforma/empresas/${e.uuid}`)}
        vacio={hayFiltros
          ? { titulo: 'Sin resultados', descripcion: 'Ningún almacén coincide con la búsqueda o el filtro' }
          : { titulo: 'Aún no hay almacenes', descripcion: 'Crea el primero con el botón "Nuevo almacén"' }}
      />

      <Pagination meta={meta} onCambiar={(page) => setFiltros((actual) => ({ ...actual, page }))} />

      <EmpresaFormModal
        key={`crear-${dialogo.tipo === 'crear' ? dialogo.apertura : 0}`}
        abierto={dialogo.tipo === 'crear'}
        planes={planes}
        onClose={cerrar}
        onCreado={alCrear}
      />

      <MotivoModal
        key={`motivo-${dialogo.apertura}`}
        abierto={dialogo.tipo === 'soporte' || dialogo.tipo === 'suspender'}
        tipo={dialogo.tipo === 'suspender' ? 'suspender' : 'soporte'}
        empresa={dialogo.empresa}
        onClose={cerrar}
        onConfirmar={async (valores) => {
          const { empresa } = dialogo;
          if (dialogo.tipo === 'suspender') {
            reemplazar(await suspenderEmpresa(empresa.uuid, valores.motivo));
            toast.exito(`${empresa.nombre} quedó suspendido`);
            cerrar();
          } else {
            // Al entrar, ProtectedRoute lleva al inicio del almacén
            await entrarSoporte({ empresaUuid: empresa.uuid, ...valores });
            toast.info(`Estás en ${empresa.nombre} como soporte de Nexoon`);
          }
        }}
      />

      <ConfirmDialog
        abierto={dialogo.tipo === 'reactivar'}
        titulo={`¿Reactivar ${dialogo.empresa?.nombre}?`}
        mensaje="Sus usuarios podrán volver a entrar de inmediato."
        textoConfirmar="Sí, reactivar"
        variante="primary"
        cargando={procesando}
        onConfirm={reactivar}
        onCancel={cerrar}
      />

      <ClaveTemporalModal
        abierto={Boolean(creado)}
        datos={creado}
        titulo={creado ? `${creado.empresa.nombre} está listo` : ''}
        onClose={() => {
          const uuid = creado?.empresa.uuid;
          setCreado(null);
          if (uuid) navegar(`/plataforma/empresas/${uuid}`);
        }}
      />
    </div>
  );
}

export default EmpresasPage;
