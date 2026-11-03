import Card from '../../../../components/Card/Card';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import GraficaDona from '../../../../components/GraficaDona/GraficaDona';
import './MediosPago.css';

/**
 * Cómo pagaron hoy (efectivo, Nequi, transferencia…) en una dona con porcentajes.
 * Las ventas a crédito sin abono no aparecen aquí: todavía no se ha recibido ese dinero.
 */
function MediosPago({ datos, cargando }) {
  return (
    <Card titulo="Medios de pago" descripcion="Lo que se recibió hoy" className="medios-pago">
      {cargando ? (
        <Skeleton forma="rectangulo" alto="14rem" />
      ) : datos.metodos.length === 0 ? (
        <EmptyState compacto icono="wallet" titulo="Sin pagos hoy" descripcion="Aquí verás cuánto entra por cada medio" />
      ) : (
        <GraficaDona
          datos={datos.metodos.map((m) => ({ nombre: m.nombre, valor: m.total }))}
          tituloCentro="Recibido hoy"
          etiqueta="Gráfica de los medios de pago de hoy"
        />
      )}
    </Card>
  );
}

export default MediosPago;
