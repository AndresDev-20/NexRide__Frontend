import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import SemaforoCuenta from '../components/SemaforoCuenta/SemaforoCuenta';
import ProgresoPago from '../components/ProgresoPago/ProgresoPago';
import TablaPagos from '../components/TablaPagos/TablaPagos';
import PagoModal from '../components/PagoModal/PagoModal';
import AnularModal from '../components/AnularModal/AnularModal';
import { obtenerCuentaPagar, anularPago } from '../services/cuentasPagar.service';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda } from '../../../utils/formatoMoneda';
import { formatearFecha, formatearFechaLarga } from '../../../utils/fechas';
import './CuentaPagarDetallePage.css';

/**
 * Detalle de una cuenta por pagar: a quién, de qué compra, cuándo vence, cuánto se ha pagado
 * (barra de progreso) y el historial de pagos. Se registran pagos y se anulan con motivo.
 */
function CuentaPagarDetallePage() {
  const { id } = useParams();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = {
    abonar: tienePermiso(PERMISOS.CUENTAS_PAGAR_ABONAR),
    verCompras: tienePermiso(PERMISOS.COMPRAS_VER),
    verProveedores: tienePermiso(PERMISOS.PROVEEDORES_VER)
  };

  const [carga, setCarga] = useState({ cargando: true, cuenta: null, error: null });
  const [version, setVersion] = useState(0);
  const [pago, setPago] = useState({ abierto: false, apertura: 0 });
  const [aAnular, setAAnular] = useState({ pago: null, apertura: 0 });

  useEffect(() => {
    let vigente = true;
    obtenerCuentaPagar(id)
      .then((cuenta) => vigente && setCarga({ cargando: false, cuenta, error: null }))
      .catch((error) => vigente && setCarga({ cargando: false, cuenta: null, error }));
    return () => {
      vigente = false;
    };
  }, [id, version]);

  const { cargando, cuenta, error } = carga;

  const confirmarAnulacion = async (motivo) => {
    try {
      const actualizada = await anularPago(aAnular.pago.id, motivo);
      setCarga((c) => ({ ...c, cuenta: actualizada }));
      toast.exito(`Se anuló el pago de ${formatoMoneda(aAnular.pago.valor)}. El saldo volvió a subir`);
      setAAnular((a) => ({ ...a, pago: null }));
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (error) {
    return (
      <div className="cuenta-pagar">
        <PageHeader titulo="Cuenta por pagar" volverA="/compras/cuentas-por-pagar" />
        <EmptyState
          variante="error"
          titulo={error.status === 404 ? 'Esta cuenta no existe' : undefined}
          descripcion={error.message}
          onReintentar={error.status === 404 ? undefined : () => setVersion((v) => v + 1)}
        />
      </div>
    );
  }

  if (cargando) {
    return (
      <div className="cuenta-pagar">
        <Skeleton ancho="40%" alto="2rem" />
        <Skeleton forma="rectangulo" alto="10rem" />
        <Skeleton forma="rectangulo" alto="12rem" />
      </div>
    );
  }

  const abierta = ['pendiente', 'parcial'].includes(cuenta.estado);

  return (
    <div className="cuenta-pagar">
      <PageHeader
        titulo={`Cuenta de ${cuenta.proveedor?.nombre}`}
        descripcion={`Compra ${cuenta.compra?.numero}${cuenta.compra?.facturaProveedor ? ` · Factura ${cuenta.compra.facturaProveedor}` : ''}`}
        volverA="/compras/cuentas-por-pagar"
        acciones={puede.abonar && abierta && (
          <Button icono="wallet" onClick={() => setPago((p) => ({ abierto: true, apertura: p.apertura + 1 }))}>Registrar pago</Button>
        )}
      />

      <section className="cuenta-pagar__hero">
        <div className="cuenta-pagar__saldo">
          <span>Saldo pendiente</span>
          <strong className="tabular">{formatoMoneda(cuenta.saldo)}</strong>
          <SemaforoCuenta cuenta={cuenta} />
        </div>
        <dl className="cuenta-pagar__datos">
          <div>
            <dt>Vence</dt>
            <dd>{formatearFechaLarga(cuenta.fechaVencimiento)}</dd>
          </div>
          <div>
            <dt>Fecha de la compra</dt>
            <dd>{formatearFecha(cuenta.compra?.fecha)}</dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd className="tabular">{formatoMoneda(cuenta.total)}</dd>
          </div>
        </dl>
        {cuenta.estado !== 'anulada' && <ProgresoPago total={cuenta.total} saldo={cuenta.saldo} />}
        <p className="cuenta-pagar__enlaces">
          {puede.verCompras && <Link to={`/compras/${cuenta.compraId}`}>Ver la compra</Link>}
          {puede.verProveedores && <Link to={`/compras/proveedores/${cuenta.proveedorId}`}>Ver el proveedor</Link>}
        </p>
      </section>

      <Card titulo="Historial de pagos" sinPadding>
        <TablaPagos
          pagos={cuenta.pagos ?? []}
          onAnular={puede.abonar && cuenta.estado !== 'anulada' ? (p) => setAAnular((a) => ({ pago: p, apertura: a.apertura + 1 })) : undefined}
        />
      </Card>

      <PagoModal
        key={`pago-${pago.apertura}`}
        abierto={pago.abierto}
        cuenta={cuenta}
        onClose={() => setPago((p) => ({ ...p, abierto: false }))}
        onPagado={() => {
          setPago((p) => ({ ...p, abierto: false }));
          setVersion((v) => v + 1);
        }}
      />

      <AnularModal
        key={`anular-${aAnular.apertura}`}
        abierto={Boolean(aAnular.pago)}
        titulo={`¿Anular el pago de ${formatoMoneda(aAnular.pago?.valor)}?`}
        advertencia="El saldo de la cuenta vuelve a subir por ese valor. El pago queda en el historial como anulado."
        textoConfirmar="Sí, anular pago"
        onClose={() => setAAnular((a) => ({ ...a, pago: null }))}
        onAnular={confirmarAnulacion}
      />
    </div>
  );
}

export default CuentaPagarDetallePage;
