import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import SearchBar from '../../../components/SearchBar/SearchBar';
import Select from '../../../components/Select/Select';
import Input from '../../../components/Input/Input';
import StatCard from '../../../components/StatCard/StatCard';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import Badge from '../../../components/Badge/Badge';
import SemaforoCuenta from '../../compras/components/SemaforoCuenta/SemaforoCuenta';
import { listarVentas, obtenerResumenVentas } from '../services/ventas.service';
import { useListado } from '../../../hooks/useListado';
import { useAuth } from '../../../hooks/useAuth';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import { formatearFechaHora, hoyBogota } from '../../../utils/fechas';
import './VentasPage.css';

/**
 * Ventas: tarjetas de hoy (ventas, total, ticket promedio y utilidad con permiso de costos),
 * listado con fechas (hoy por defecto), vendedor (con ver_todas), tipo, estado y búsqueda por
 * número o cliente. Sin ventas.ver_todas cada vendedor ve solo las suyas.
 */
function VentasPage() {
  const navegar = useNavigate();
  const { tienePermiso } = useAuth();
  const puede = {
    vender: tienePermiso(PERMISOS.VENTAS_CREAR),
    verTodas: tienePermiso(PERMISOS.VENTAS_VER_TODAS)
  };
  const hoy = hoyBogota();

  const [filtros, setFiltros] = useState({ q: '', desde: hoy, hasta: hoy, vendedorId: '', tipo: '', estado: '', page: 1 });
  const [resumen, setResumen] = useState(null);
  const { datos, meta, cargando, error, recargar } = useListado(listarVentas, filtros);

  useEffect(() => {
    let vigente = true;
    obtenerResumenVentas({ periodo: 'dia' }).then((r) => vigente && setResumen(r)).catch(() => {});
    return () => {
      vigente = false;
    };
  }, []);

  const filtrar = (cambios) => setFiltros((f) => ({ ...f, ...cambios, page: 1 }));
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);
  const t = resumen?.totales;

  const columnas = [
    {
      clave: 'numero',
      titulo: 'Venta',
      principal: true,
      render: (v) => (
        <span className="ventas-page__numero">
          <strong className={v.estado === 'anulada' ? 'ventas-page__anulada' : undefined}>{v.numero}</strong>
          <small>{formatearFechaHora(v.fecha)}</small>
        </span>
      )
    },
    { clave: 'cliente', titulo: 'Cliente', render: (v) => v.cliente?.nombre },
    { clave: 'vendedor', titulo: 'Vendedor', ocultarEnMovil: true, render: (v) => v.vendedor?.nombre },
    { clave: 'unidades', titulo: 'Und.', alinear: 'centro', ocultarEnMovil: true, render: (v) => <span className="tabular">{formatoNumero(v.unidades)}</span> },
    {
      clave: 'tipo',
      titulo: 'Pago',
      render: (v) => {
        if (v.estado === 'anulada') return <Badge variante="neutral">Anulada</Badge>;
        if (v.tipo === 'contado') return <Badge variante="info">Contado</Badge>;
        if (v.tipo === 'financiera') return <Badge variante="primary">Financiera</Badge>;
        return <SemaforoCuenta cuenta={v.cuentaPorCobrar} corto />;
      }
    },
    { clave: 'total', titulo: 'Total', alinear: 'derecha', render: (v) => <strong className={v.estado === 'anulada' ? 'tabular ventas-page__anulada' : 'tabular'}>{formatoMoneda(v.totalCliente ?? v.total)}</strong> }
  ];

  const hayFiltros = filtros.q || filtros.vendedorId || filtros.tipo || filtros.estado || filtros.desde !== hoy || filtros.hasta !== hoy;

  return (
    <div className="ventas-page">
      <PageHeader
        titulo="Ventas"
        descripcion={puede.verTodas ? 'Todas las ventas del almacén' : 'Tus ventas'}
        acciones={puede.vender && <Button icono="cart" onClick={() => navegar('/pos')}>Punto de venta</Button>}
      />

      <section className="ventas-page__hoy" aria-label="Ventas de hoy">
        <StatCard titulo="Ventas de hoy" valor={t?.ventas ?? 0} icono="receipt" cargando={!resumen} />
        <StatCard titulo="Vendido hoy" valor={t?.total ?? 0} formato="moneda" icono="trending-up" color="success" cargando={!resumen} />
        <StatCard titulo="Ticket promedio" valor={t?.ticketPromedio ?? 0} formato="moneda" icono="cart" color="accent" cargando={!resumen} />
        {t?.utilidad !== undefined
          ? <StatCard titulo="Utilidad de hoy" valor={t.utilidad} formato="moneda" icono="wallet" color="warning" />
          : <StatCard titulo="A crédito hoy" valor={t?.credito ?? 0} formato="moneda" icono="clock" color="warning" cargando={!resumen} />}
      </section>

      <div className="ventas-page__filtros">
        <SearchBar placeholder="Número, cliente o documento" onBuscar={buscar} className="ventas-page__buscador" />
        <Input etiqueta="Desde" type="date" value={filtros.desde} max={filtros.hasta || hoy} onChange={(e) => filtrar({ desde: e.target.value })} />
        <Input etiqueta="Hasta" type="date" value={filtros.hasta} min={filtros.desde || undefined} max={hoy} onChange={(e) => filtrar({ hasta: e.target.value })} />
        {puede.verTodas && resumen?.porVendedor?.length > 0 && (
          <Select
            etiqueta="Vendedor"
            value={filtros.vendedorId}
            onChange={(e) => filtrar({ vendedorId: e.target.value })}
            opciones={[{ valor: '', etiqueta: 'Todos' }, ...resumen.porVendedor.map((v) => ({ valor: String(v.vendedorId), etiqueta: v.nombre }))]}
          />
        )}
        <Select etiqueta="Pago" value={filtros.tipo} onChange={(e) => filtrar({ tipo: e.target.value })} opciones={[{ valor: '', etiqueta: 'Todos' }, { valor: 'contado', etiqueta: 'Contado' }, { valor: 'credito', etiqueta: 'Crédito' }, { valor: 'financiera', etiqueta: 'Financiera' }]} />
        <Select etiqueta="Estado" value={filtros.estado} onChange={(e) => filtrar({ estado: e.target.value })} opciones={[{ valor: '', etiqueta: 'Todas' }, { valor: 'registrada', etiqueta: 'Registradas' }, { valor: 'anulada', etiqueta: 'Anuladas' }]} />
      </div>

      <Table
        columnas={columnas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={(v) => navegar(`/ventas/${v.id}`)}
        vacio={hayFiltros
          ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ninguna venta coincide con los filtros' }
          : {
            icono: 'receipt',
            titulo: 'Todavía no hay ventas hoy',
            descripcion: 'Las ventas del punto de venta aparecen aquí',
            accion: puede.vender && <Button icono="cart" onClick={() => navegar('/pos')}>Ir al punto de venta</Button>
          }}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />
    </div>
  );
}

export default VentasPage;
