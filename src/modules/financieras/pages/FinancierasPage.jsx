import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import StatCard from '../../../components/StatCard/StatCard';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import Badge from '../../../components/Badge/Badge';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import FinancieraModal from '../components/FinancieraModal/FinancieraModal';
import { listarFinancieras, cambiarEstadoFinanciera, listarCobros } from '../services/financieras.service';
import { useListado } from '../../../hooks/useListado';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero, formatoPorcentaje } from '../../../utils/formatoMoneda';
import './FinancierasPage.css';

const FILTROS_ESTADO = { '': {}, activas: { activo: 'true' }, inactivas: { activo: 'false' } };

/**
 * Financieras (Addi, Sistecrédito…): su % de recargo, cuántas ventas llevan y cuánto deben.
 * Crear y editar en modal, activar o desactivar. Al tocar una se ven sus cobros.
 */
function FinancierasPage() {
  const navegar = useNavigate();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = {
    gestionar: tienePermiso(PERMISOS.FINANCIERAS_GESTIONAR),
    cobros: tienePermiso([PERMISOS.FINANCIERAS_VER, PERMISOS.FINANCIERAS_COBROS])
  };

  const [filtros, setFiltros] = useState({ q: '', estado: '', page: 1 });
  const [modal, setModal] = useState({ abierto: false, financiera: null, apertura: 0 });
  const [confirmar, setConfirmar] = useState(null);
  const [procesando, setProcesando] = useState(false);
  const [totales, setTotales] = useState(null);

  const servicio = useCallback(({ estado, ...resto }) => listarFinancieras({ ...resto, ...FILTROS_ESTADO[estado] }), []);
  const { datos, meta, cargando, error, recargar, reemplazar } = useListado(servicio, filtros);
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);

  // Totales de lo que deben todas las financieras (los trae el listado de cobros)
  useEffect(() => {
    if (!puede.cobros) return undefined;
    let vigente = true;
    listarCobros({ estado: 'pendiente', limit: 1 })
      .then(({ meta: m }) => vigente && setTotales(m.totales))
      .catch(() => vigente && setTotales({ pendiente: 0, ventasPendientes: 0, recibido: 0 }));
    return () => {
      vigente = false;
    };
  }, [puede.cobros, datos]);

  const abrirModal = (financiera = null) => setModal((m) => ({ abierto: true, financiera, apertura: m.apertura + 1 }));

  const cambiarEstado = async () => {
    const financiera = confirmar;
    setProcesando(true);
    try {
      const actualizada = await cambiarEstadoFinanciera(financiera.id, !financiera.activo);
      reemplazar(actualizada);
      toast.exito(actualizada.activo ? `${financiera.nombre} activada` : `${financiera.nombre} desactivada: no aparecerá al vender`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(false);
      setConfirmar(null);
    }
  };

  const columnas = [
    {
      clave: 'nombre',
      titulo: 'Financiera',
      principal: true,
      render: (f) => (
        <span className="financieras-page__nombre">
          <strong>{f.nombre}</strong>
          <small>{[f.nit && `NIT ${f.nit}`, f.contacto, f.telefono].filter(Boolean).join(' · ') || 'Sin datos de contacto'}</small>
        </span>
      )
    },
    {
      clave: 'recargoPorcentaje',
      titulo: 'Recargo',
      alinear: 'centro',
      render: (f) => <Badge variante="primary">{formatoPorcentaje(f.recargoPorcentaje, 2)}</Badge>
    },
    { clave: 'totalVentas', titulo: 'Ventas', alinear: 'centro', ocultarEnMovil: true, render: (f) => <span className="tabular">{formatoNumero(f.totalVentas)}</span> },
    {
      clave: 'porCobrar',
      titulo: 'Nos debe',
      alinear: 'derecha',
      render: (f) => (f.porCobrar > 0
        ? <strong className="tabular financieras-page__deuda">{formatoMoneda(f.porCobrar)}</strong>
        : <span className="financieras-page__muted">—</span>)
    },
    { clave: 'activo', titulo: 'Estado', render: (f) => <Badge variante={f.activo ? 'success' : 'neutral'} punto>{f.activo ? 'Activa' : 'Inactiva'}</Badge> },
    {
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (f) => puede.gestionar && (
        <span className="financieras-page__acciones" onClick={(e) => e.stopPropagation()}>
          <Button variante="ghost" tamano="sm" icono="edit" soloIcono title="Editar" aria-label={`Editar ${f.nombre}`} onClick={() => abrirModal(f)} />
          <Button
            variante="ghost"
            tamano="sm"
            icono={f.activo ? 'eye-off' : 'eye'}
            soloIcono
            title={f.activo ? 'Desactivar' : 'Activar'}
            aria-label={`${f.activo ? 'Desactivar' : 'Activar'} ${f.nombre}`}
            onClick={() => setConfirmar(f)}
          />
        </span>
      )
    }
  ];

  const hayFiltros = filtros.q || filtros.estado;

  return (
    <div className="financieras-page">
      <PageHeader
        titulo="Financieras"
        descripcion="Empresas que le financian la compra al cliente, con su recargo"
        acciones={(
          <>
            {puede.cobros && <Button variante="secondary" icono="inbox" onClick={() => navegar('/financieras/cobros')}>Cobros pendientes</Button>}
            {puede.gestionar && <Button icono="plus" onClick={() => abrirModal()}>Nueva financiera</Button>}
          </>
        )}
      />

      {puede.cobros && (
        <section className="financieras-page__resumen" aria-label="Resumen">
          <button type="button" className="financieras-page__tarjeta" onClick={() => navegar('/financieras/cobros')}>
            <StatCard titulo={`Nos deben · ${formatoNumero(totales?.ventasPendientes ?? 0)} venta(s)`} valor={totales?.pendiente ?? 0} formato="moneda" icono="bank" color="warning" cargando={!totales} />
          </button>
          <button type="button" className="financieras-page__tarjeta" onClick={() => navegar('/financieras/cobros?estado=recibido')}>
            <StatCard titulo="Ya pagaron" valor={totales?.recibido ?? 0} formato="moneda" icono="check-circle" color="success" cargando={!totales} />
          </button>
        </section>
      )}

      <div className="financieras-page__filtros">
        <SearchBar placeholder="Nombre, NIT o asesor" onBuscar={buscar} />
        <SegmentedControl
          etiqueta="Estado"
          valor={filtros.estado}
          onCambiar={(estado) => setFiltros((f) => ({ ...f, estado, page: 1 }))}
          opciones={[{ valor: '', etiqueta: 'Todas' }, { valor: 'activas', etiqueta: 'Activas' }, { valor: 'inactivas', etiqueta: 'Inactivas' }]}
        />
      </div>

      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={puede.cobros ? (f) => navegar(`/financieras/cobros?financieraId=${f.id}`) : undefined}
        vacio={hayFiltros
          ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ninguna financiera coincide con la búsqueda o el filtro' }
          : {
            icono: 'bank',
            titulo: 'Aún no hay financieras',
            descripcion: 'Crea Addi, Sistecrédito o la que uses para vender a cuotas',
            accion: puede.gestionar && <Button icono="plus" onClick={() => abrirModal()}>Nueva financiera</Button>
          }}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />

      <FinancieraModal
        key={modal.apertura}
        abierto={modal.abierto}
        financiera={modal.financiera}
        onClose={() => setModal((m) => ({ ...m, abierto: false }))}
        onGuardado={() => {
          setModal((m) => ({ ...m, abierto: false }));
          recargar();
        }}
      />

      <ConfirmDialog
        abierto={Boolean(confirmar)}
        titulo={`¿${confirmar?.activo ? 'Desactivar' : 'Activar'} ${confirmar?.nombre}?`}
        mensaje={confirmar?.activo
          ? 'No aparecerá al vender. Sus ventas y lo que debe siguen igual.'
          : 'Volverá a aparecer en el punto de venta.'}
        textoConfirmar={confirmar?.activo ? 'Sí, desactivar' : 'Sí, activar'}
        variante={confirmar?.activo ? 'warning' : 'primary'}
        cargando={procesando}
        onConfirm={cambiarEstado}
        onCancel={() => setConfirmar(null)}
      />
    </div>
  );
}

export default FinancierasPage;
