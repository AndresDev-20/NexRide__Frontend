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
import ProveedorModal from '../components/ProveedorModal/ProveedorModal';
import SemaforoCuenta from '../components/SemaforoCuenta/SemaforoCuenta';
import PagoModal from '../components/PagoModal/PagoModal';
import { obtenerProveedor, obtenerEstadoCuenta } from '../services/proveedores.service';
import { useAuth } from '../../../hooks/useAuth';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda } from '../../../utils/formatoMoneda';
import { formatearFecha } from '../../../utils/fechas';
import './ProveedorDetallePage.css';

/**
 * Detalle de un proveedor: datos de contacto y, con permiso de cuentas por pagar, su estado
 * de cuenta (comprado, abonado, saldo y vencido), cuentas abiertas con semáforo, últimas
 * compras y últimos pagos. Desde aquí se paga una cuenta o se arranca una compra.
 */
function ProveedorDetallePage() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { tienePermiso } = useAuth();
  const puede = {
    editar: tienePermiso(PERMISOS.PROVEEDORES_EDITAR),
    comprar: tienePermiso(PERMISOS.COMPRAS_CREAR),
    verCuentas: tienePermiso(PERMISOS.CUENTAS_PAGAR_VER),
    abonar: tienePermiso(PERMISOS.CUENTAS_PAGAR_ABONAR),
    verCompras: tienePermiso(PERMISOS.COMPRAS_VER)
  };

  const [carga, setCarga] = useState({ cargando: true, datos: null, error: null });
  const [version, setVersion] = useState(0);
  const [modal, setModal] = useState({ abierto: false, apertura: 0 });
  const [pago, setPago] = useState({ abierto: false, cuenta: null, apertura: 0 });

  // Con permiso de cuentas se pide el estado de cuenta completo; si no, solo el proveedor
  useEffect(() => {
    let vigente = true;
    const pedir = puede.verCuentas ? obtenerEstadoCuenta(id) : obtenerProveedor(id).then((proveedor) => ({ proveedor }));
    pedir
      .then((datos) => vigente && setCarga({ cargando: false, datos, error: null }))
      .catch((error) => vigente && setCarga({ cargando: false, datos: null, error }));
    return () => {
      vigente = false;
    };
  }, [id, version, puede.verCuentas]);

  const recargar = () => setVersion((v) => v + 1);
  const { cargando, datos, error } = carga;

  if (error) {
    return (
      <div className="proveedor-detalle">
        <PageHeader titulo="Proveedor" volverA="/compras/proveedores" />
        <EmptyState variante="error" titulo={error.status === 404 ? 'Este proveedor no existe' : undefined} descripcion={error.message} onReintentar={error.status === 404 ? undefined : recargar} />
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="proveedor-detalle">
        <Skeleton ancho="40%" alto="2rem" />
        <Skeleton forma="rectangulo" alto="8rem" />
        <Skeleton forma="rectangulo" alto="14rem" />
      </div>
    );
  }

  const { proveedor, resumen, cuentas = [], compras = [], pagos = [] } = datos;

  const columnasCuentas = [
    { clave: 'compra', titulo: 'Compra', principal: true, render: (c) => <strong>{c.compra?.numero}</strong> },
    { clave: 'fechaVencimiento', titulo: 'Vence', render: (c) => formatearFecha(c.fechaVencimiento) },
    { clave: 'semaforo', titulo: 'Estado', render: (c) => <SemaforoCuenta cuenta={c} /> },
    { clave: 'saldo', titulo: 'Saldo', alinear: 'derecha', render: (c) => <strong className="tabular">{formatoMoneda(c.saldo)}</strong> },
    ...(puede.abonar ? [{
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (c) => (
        <Button tamano="sm" icono="wallet" onClick={(e) => { e.stopPropagation(); setPago((p) => ({ abierto: true, cuenta: { ...c, proveedor }, apertura: p.apertura + 1 })); }}>
          Pagar
        </Button>
      )
    }] : [])
  ];

  const columnasCompras = [
    {
      clave: 'numero',
      titulo: 'Compra',
      principal: true,
      render: (c) => (
        <span className="proveedor-detalle__compra">
          <strong>{c.numero}</strong>
          {c.facturaProveedor && <small>Factura {c.facturaProveedor}</small>}
        </span>
      )
    },
    { clave: 'fecha', titulo: 'Fecha', render: (c) => formatearFecha(c.fecha) },
    { clave: 'tipo', titulo: 'Tipo', render: (c) => <Badge variante={c.tipo === 'credito' ? 'accent' : 'info'}>{c.tipo === 'credito' ? 'Crédito' : 'Contado'}</Badge> },
    {
      clave: 'total',
      titulo: 'Total',
      alinear: 'derecha',
      render: (c) => (c.estado === 'anulada'
        ? <Badge variante="neutral">Anulada</Badge>
        : <strong className="tabular">{formatoMoneda(c.total)}</strong>)
    }
  ];

  const columnasPagos = [
    { clave: 'fecha', titulo: 'Fecha', principal: true, render: (p) => formatearFecha(p.fecha) },
    { clave: 'compra', titulo: 'Compra', render: (p) => p.cuenta?.compra?.numero },
    { clave: 'metodo', titulo: 'Método', render: (p) => p.metodoPago?.nombre },
    { clave: 'valor', titulo: 'Valor', alinear: 'derecha', render: (p) => <strong className="tabular">{formatoMoneda(p.valor)}</strong> }
  ];

  return (
    <div className="proveedor-detalle">
      <PageHeader
        titulo={proveedor.nombre}
        descripcion={`NIT ${proveedor.nit}${proveedor.diasCredito ? ` · ${proveedor.diasCredito} días de crédito` : ' · De contado'}`}
        volverA="/compras/proveedores"
        acciones={(
          <>
            {puede.editar && <Button variante="secondary" icono="edit" onClick={() => setModal((m) => ({ abierto: true, apertura: m.apertura + 1 }))}>Editar</Button>}
            {puede.comprar && proveedor.activo && (
              <Button icono="truck" onClick={() => navegar(`/compras/nueva?proveedor=${proveedor.id}`)}>Nueva compra</Button>
            )}
          </>
        )}
      />

      <section className="proveedor-detalle__contacto">
        {!proveedor.activo && <Badge variante="neutral" punto>Inactivo: no recibe compras nuevas</Badge>}
        <ul className="proveedor-detalle__datos">
          {proveedor.contacto && <li><Icon nombre="user" tamano={16} /> {proveedor.contacto}</li>}
          {proveedor.telefono && <li><Icon nombre="info" tamano={16} /> <a href={`tel:${proveedor.telefono}`}>{proveedor.telefono}</a></li>}
          {proveedor.email && <li><Icon nombre="inbox" tamano={16} /> <a href={`mailto:${proveedor.email}`}>{proveedor.email}</a></li>}
          {proveedor.direccion && <li><Icon nombre="store" tamano={16} /> {proveedor.direccion}</li>}
        </ul>
        {proveedor.notas && <p className="proveedor-detalle__notas">{proveedor.notas}</p>}
      </section>

      {resumen && (
        <section className="proveedor-detalle__resumen" aria-label="Estado de cuenta">
          <StatCard titulo="Comprado" valor={resumen.comprado} formato="moneda" icono="truck" />
          <StatCard titulo="Abonado" valor={resumen.abonado} formato="moneda" icono="check-circle" color="success" />
          <StatCard titulo="Le debemos" valor={resumen.saldo} formato="moneda" icono="wallet" color="warning" />
          <StatCard titulo="Vencido" valor={resumen.vencido} formato="moneda" icono="alert-circle" color="danger" />
        </section>
      )}

      {puede.verCuentas && (
        <Card titulo="Cuentas por pagar abiertas" sinPadding>
          <Table
            columnas={columnasCuentas}
            datos={cuentas}
            onFilaClick={(c) => navegar(`/compras/cuentas-por-pagar/${c.id}`)}
            vacio={{ icono: 'check-circle', titulo: 'Al día', descripcion: 'No le debemos nada a este proveedor' }}
          />
        </Card>
      )}

      {puede.verCuentas && (
        <div className="proveedor-detalle__grid">
          <Card titulo="Últimas compras" sinPadding>
            <Table
              columnas={columnasCompras}
              datos={compras}
              onFilaClick={puede.verCompras ? (c) => navegar(`/compras/${c.id}`) : undefined}
              vacio={{ icono: 'truck', titulo: 'Sin compras', descripcion: 'Todavía no se le ha comprado nada' }}
            />
          </Card>
          <Card titulo="Últimos pagos" sinPadding>
            <Table columnas={columnasPagos} datos={pagos} vacio={{ icono: 'wallet', titulo: 'Sin pagos' }} />
          </Card>
        </div>
      )}

      <ProveedorModal
        key={`p-${modal.apertura}`}
        abierto={modal.abierto}
        proveedor={proveedor}
        onClose={() => setModal((m) => ({ ...m, abierto: false }))}
        onGuardado={() => {
          setModal((m) => ({ ...m, abierto: false }));
          recargar();
        }}
      />

      <PagoModal
        key={`pago-${pago.apertura}`}
        abierto={pago.abierto}
        cuenta={pago.cuenta}
        onClose={() => setPago((p) => ({ ...p, abierto: false }))}
        onPagado={() => {
          setPago((p) => ({ ...p, abierto: false }));
          recargar();
        }}
      />
    </div>
  );
}

export default ProveedorDetallePage;
