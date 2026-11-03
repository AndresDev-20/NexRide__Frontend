import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Icon from '../../../components/Icon/Icon';
import StatCard from '../../../components/StatCard/StatCard';
import Table from '../../../components/Table/Table';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import ClienteModal from '../components/ClienteModal/ClienteModal';
import SemaforoCuenta from '../../compras/components/SemaforoCuenta/SemaforoCuenta';
import { obtenerCliente } from '../services/clientes.service';
import { useAuth } from '../../../hooks/useAuth';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda } from '../../../utils/formatoMoneda';
import { formatearFecha, formatearFechaHora } from '../../../utils/fechas';
import './ClienteDetallePage.css';

/**
 * Detalle de un cliente: contacto, cuánto ha comprado, cuánto debe, últimas compras y
 * cuentas por cobrar abiertas con su semáforo. Sin ventas.ver_todas, las compras que se ven
 * son solo las que hizo el vendedor en sesión.
 */
function ClienteDetallePage() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { tienePermiso } = useAuth();
  const puede = { editar: tienePermiso(PERMISOS.CLIENTES_EDITAR), verVentas: tienePermiso([PERMISOS.VENTAS_VER, PERMISOS.VENTAS_VER_TODAS]) };

  const [carga, setCarga] = useState({ cargando: true, cliente: null, error: null });
  const [version, setVersion] = useState(0);
  const [modal, setModal] = useState({ abierto: false, apertura: 0 });

  useEffect(() => {
    let vigente = true;
    obtenerCliente(id)
      .then((cliente) => vigente && setCarga({ cargando: false, cliente, error: null }))
      .catch((error) => vigente && setCarga({ cargando: false, cliente: null, error }));
    return () => {
      vigente = false;
    };
  }, [id, version]);

  const { cargando, cliente, error } = carga;

  if (error) {
    return (
      <div className="cliente-detalle">
        <PageHeader titulo="Cliente" volverA="/clientes" />
        <EmptyState variante="error" titulo={error.status === 404 ? 'Este cliente no existe' : undefined} descripcion={error.message} onReintentar={error.status === 404 ? undefined : () => setVersion((v) => v + 1)} />
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="cliente-detalle">
        <Skeleton ancho="40%" alto="2rem" />
        <Skeleton forma="rectangulo" alto="8rem" />
        <Skeleton forma="rectangulo" alto="14rem" />
      </div>
    );
  }

  const columnasVentas = [
    { clave: 'numero', titulo: 'Venta', principal: true, render: (v) => <strong>{v.numero}</strong> },
    { clave: 'fecha', titulo: 'Fecha', render: (v) => formatearFechaHora(v.fecha) },
    { clave: 'tipo', titulo: 'Pago', render: (v) => (v.estado === 'anulada' ? <Badge variante="neutral">Anulada</Badge> : <Badge variante={v.tipo === 'credito' ? 'accent' : 'info'}>{v.tipo === 'credito' ? 'Crédito' : 'Contado'}</Badge>) },
    { clave: 'vendedor', titulo: 'Vendedor', ocultarEnMovil: true, render: (v) => v.vendedor?.nombre ?? '—' },
    { clave: 'total', titulo: 'Total', alinear: 'derecha', render: (v) => <strong className="tabular">{formatoMoneda(v.total)}</strong> }
  ];

  const columnasCuentas = [
    { clave: 'venta', titulo: 'Venta', principal: true, render: (c) => <strong>{c.venta?.numero}</strong> },
    { clave: 'vence', titulo: 'Vence', render: (c) => formatearFecha(c.fechaVencimiento) },
    { clave: 'semaforo', titulo: 'Estado', render: (c) => <SemaforoCuenta cuenta={c} /> },
    { clave: 'saldo', titulo: 'Saldo', alinear: 'derecha', render: (c) => <strong className="tabular">{formatoMoneda(c.saldo)}</strong> }
  ];

  return (
    <div className="cliente-detalle">
      <PageHeader
        titulo={cliente.nombre}
        descripcion={`${cliente.tipoDocumento} ${cliente.documento}`}
        volverA="/clientes"
        acciones={puede.editar && !cliente.esSistema && (
          <Button variante="secondary" icono="edit" onClick={() => setModal((m) => ({ abierto: true, apertura: m.apertura + 1 }))}>Editar</Button>
        )}
      />

      <section className="cliente-detalle__contacto">
        {!cliente.activo && <Badge variante="neutral" punto>Inactivo</Badge>}
        <ul>
          {cliente.telefono && <li><Icon nombre="info" tamano={16} /> <a href={`tel:${cliente.telefono}`}>{cliente.telefono}</a></li>}
          {cliente.email && <li><Icon nombre="inbox" tamano={16} /> <a href={`mailto:${cliente.email}`}>{cliente.email}</a></li>}
          {cliente.direccion && <li><Icon nombre="store" tamano={16} /> {cliente.direccion}</li>}
          {!cliente.telefono && !cliente.email && !cliente.direccion && <li className="cliente-detalle__sin-datos">Sin datos de contacto</li>}
        </ul>
      </section>

      <section className="cliente-detalle__resumen" aria-label="Resumen del cliente">
        <StatCard titulo="Compras" valor={cliente.resumen.compras} icono="cart" />
        <StatCard titulo="Total comprado" valor={cliente.resumen.comprado} formato="moneda" icono="trending-up" color="success" />
        <StatCard titulo="Nos debe" valor={cliente.saldoPendiente} formato="moneda" icono="wallet" color={cliente.saldoPendiente > 0 ? 'warning' : 'primary'} />
      </section>
      {cliente.resumen.ultimaCompra && <p className="cliente-detalle__ultima">Última compra: {formatearFechaHora(cliente.resumen.ultimaCompra)}</p>}

      {cliente.cuentas.length > 0 && (
        <Card titulo="Cuentas por cobrar abiertas" sinPadding>
          <Table columnas={columnasCuentas} datos={cliente.cuentas} />
        </Card>
      )}

      <Card titulo="Últimas compras" sinPadding>
        <Table
          columnas={columnasVentas}
          datos={cliente.ventas}
          onFilaClick={puede.verVentas ? (v) => navegar(`/ventas/${v.id}`) : undefined}
          vacio={{ icono: 'cart', titulo: 'Sin compras', descripcion: 'Este cliente todavía no tiene ventas registradas' }}
        />
      </Card>

      <ClienteModal
        key={modal.apertura}
        abierto={modal.abierto}
        cliente={cliente}
        onClose={() => setModal((m) => ({ ...m, abierto: false }))}
        onGuardado={() => {
          setModal((m) => ({ ...m, abierto: false }));
          setVersion((v) => v + 1);
        }}
      />
    </div>
  );
}

export default ClienteDetallePage;
