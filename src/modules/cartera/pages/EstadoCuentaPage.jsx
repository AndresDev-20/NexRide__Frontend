import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Modal from '../../../components/Modal/Modal';
import Checkbox from '../../../components/Checkbox/Checkbox';
import StatCard from '../../../components/StatCard/StatCard';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import PdfVista from '../../../components/PdfVista/PdfVista';
import SemaforoCuenta from '../../compras/components/SemaforoCuenta/SemaforoCuenta';
import ProgresoPago from '../../compras/components/ProgresoPago/ProgresoPago';
import EdadesCartera from '../components/EdadesCartera/EdadesCartera';
import TablaRecibos from '../components/TablaRecibos/TablaRecibos';
import ReciboDetalleModal from '../components/ReciboDetalleModal/ReciboDetalleModal';
import FlujoAbono from '../components/FlujoAbono/FlujoAbono';
import AgregarDeudaModal from '../components/AgregarDeudaModal/AgregarDeudaModal';
import { obtenerEstadoCuenta, obtenerEstadoCuentaPdf, descargarEstadoCuenta, listarRecibos } from '../services/cartera.service';
import { useAbono } from '../hooks/useAbono';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda } from '../../../utils/formatoMoneda';
import { formatearFecha, formatearFechaLarga } from '../../../utils/fechas';
import { imprimirPdf } from '../../../utils/imprimir';
import { cx } from '../../../utils/clases';
import './EstadoCuentaPage.css';
import { esDeudaManual, nombreCuenta, origenCuenta } from '../utils/origenCuenta';

/**
 * Estado de cuenta de un cliente: cuánto debe, cuánto está vencido, las edades de su
 * cartera, cada venta a crédito con sus abonos y sus últimos recibos.
 * Se registra el abono general (se reparte solo) o a una venta, y se ve, imprime o descarga
 * el estado de cuenta en PDF.
 */
function EstadoCuentaPage() {
  const { id } = useParams();
  const toast = useToast();
  const { tienePermiso } = useAuth();
  const puede = {
    abonar: tienePermiso(PERMISOS.CARTERA_ABONAR),
    verCliente: tienePermiso(PERMISOS.CLIENTES_VER),
    agregarDeuda: tienePermiso(PERMISOS.CARTERA_AGREGAR_DEUDA)
  };

  const [todas, setTodas] = useState(false);
  const [version, setVersion] = useState(0);
  const [carga, setCarga] = useState({ clave: null, estado: null, recibos: [], error: null });
  const [pdf, setPdf] = useState({ abierto: false, ocupado: null });
  const [reciboAbierto, setReciboAbierto] = useState(null);
  // `apertura` cambia la key del modal para que cada vez empiece limpio
  const [deuda, setDeuda] = useState({ abierto: false, apertura: 0 });
  const clave = `${id}-${todas}-${version}`;

  useEffect(() => {
    let vigente = true;
    Promise.all([obtenerEstadoCuenta(id, { todas }), listarRecibos({ clienteId: id, limit: 5 })])
      .then(([estado, { datos }]) => vigente && setCarga({ clave, estado, recibos: datos, error: null }))
      .catch((error) => vigente && setCarga({ clave, estado: null, recibos: [], error }));
    return () => {
      vigente = false;
    };
  }, [id, todas, version, clave]);

  const recargar = () => setVersion((v) => v + 1);
  const abono = useAbono({ onRegistrado: recargar });
  const { estado, recibos, error } = carga;
  const primeraCarga = !estado && carga.clave !== clave;

  const conPdf = async (accion, hacer) => {
    setPdf((p) => ({ ...p, ocupado: accion }));
    try {
      await hacer();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPdf((p) => ({ ...p, ocupado: null }));
    }
  };

  if (error) {
    return (
      <div className="estado-cuenta">
        <PageHeader titulo="Estado de cuenta" volverA="/cartera" />
        <EmptyState
          variante="error"
          titulo={error.status === 404 ? 'Este cliente no existe' : undefined}
          descripcion={error.message}
          onReintentar={error.status === 404 ? undefined : recargar}
        />
      </div>
    );
  }

  if (primeraCarga) {
    return (
      <div className="estado-cuenta">
        <Skeleton ancho="40%" alto="2rem" />
        <Skeleton forma="rectangulo" alto="8rem" />
        <Skeleton forma="rectangulo" alto="6rem" />
        <Skeleton forma="rectangulo" alto="14rem" />
      </div>
    );
  }

  const { cliente, totales } = estado;
  const abiertas = (c) => ['pendiente', 'parcial'].includes(c.estado);
  const contacto = [`${cliente.tipoDocumento} ${cliente.documento}`, cliente.telefono, cliente.email].filter(Boolean).join(' · ');

  return (
    <div className="estado-cuenta">
      <PageHeader
        titulo={cliente.nombre}
        descripcion={contacto}
        volverA="/cartera"
        acciones={(
          <>
            {puede.agregarDeuda && !cliente.esSistema && cliente.activo && (
              <Button variante="secondary" icono="plus" onClick={() => setDeuda((d) => ({ abierto: true, apertura: d.apertura + 1 }))}>Agregar deuda</Button>
            )}
            <Button variante="secondary" icono="file" onClick={() => setPdf((p) => ({ ...p, abierto: true }))}>Estado de cuenta PDF</Button>
            {puede.abonar && totales.saldo > 0 && (
              <Button icono="wallet" onClick={() => abono.abrir({ cliente: { id: cliente.id, nombre: cliente.nombre } })}>Registrar abono</Button>
            )}
          </>
        )}
      />

      <section className="estado-cuenta__resumen" aria-label="Resumen de la cuenta">
        <div className="estado-cuenta__debe">
          <span>{totales.saldo > 0 ? 'Nos debe' : 'Está a paz y salvo'}</span>
          <strong className="tabular">{formatoMoneda(totales.saldo)}</strong>
          <small>Corte al {formatearFechaLarga(estado.fechaCorte)}</small>
        </div>
        <StatCard titulo="Vencido" valor={totales.vencido} formato="moneda" icono="alert-circle" color={totales.vencido > 0 ? 'danger' : 'success'} />
        <StatCard titulo="Vence en 7 días" valor={totales.porVencer} formato="moneda" icono="clock" color="warning" />
        <StatCard titulo="Ventas abiertas" valor={totales.cuentas} icono="receipt" />
      </section>

      {totales.saldo > 0 && (
        <Card titulo="Edades de su cartera">
          <EdadesCartera edades={estado.edades} compacto />
        </Card>
      )}

      <Card
        titulo="Ventas a crédito y deudas"
        acciones={<Checkbox etiqueta="Incluir las pagadas" checked={todas} onChange={(e) => setTodas(e.target.checked)} />}
      >
        {estado.cuentas.length === 0 ? (
          <EmptyState compacto icono="check-circle" titulo="Sin ventas pendientes" descripcion={todas ? 'Este cliente no tiene ventas a crédito' : 'Todo lo que compró a crédito ya está pagado'} />
        ) : (
          <ul className="estado-cuenta__cuentas">
            {estado.cuentas.map((c, i) => (
              <li key={c.id} className={cx('estado-cuenta__cuenta', 'cascade-item', c.vencida && 'estado-cuenta__cuenta--vencida')} style={{ '--stagger-index': i }}>
                <div className="estado-cuenta__cuenta-cabeza">
                  <span className="estado-cuenta__cuenta-titulo">
                    <Link to={`/cartera/cuentas/${c.id}`} className="estado-cuenta__venta">{nombreCuenta(c)}</Link>
                    <small>{esDeudaManual(c) ? `${c.concepto} · ` : ''}{formatearFecha(origenCuenta(c).fecha)} · vence {formatearFecha(c.fechaVencimiento)}</small>
                  </span>
                  <SemaforoCuenta cuenta={c} />
                </div>
                <ProgresoPago total={c.total} saldo={c.saldo} />
                <div className="estado-cuenta__cuenta-pie">
                  <ul className="estado-cuenta__abonos">
                    {c.abonoInicial > 0 && <li>Abono inicial en la venta: <strong className="tabular">{formatoMoneda(c.abonoInicial)}</strong></li>}
                    {c.abonos.map((a) => (
                      <li key={a.id}>
                        {formatearFecha(a.fecha)} ·{' '}
                        <button type="button" className="estado-cuenta__recibo" onClick={() => setReciboAbierto(a.numero)}>{a.numero}</button>
                        {' '}· {a.metodoPago?.nombre}: <strong className="tabular">{formatoMoneda(a.valor)}</strong>
                      </li>
                    ))}
                    {!c.abonoInicial && !c.abonos.length && <li>Sin abonos todavía</li>}
                  </ul>
                  <div className="estado-cuenta__saldo">
                    <span>Saldo</span>
                    <strong className="tabular">{formatoMoneda(c.saldo)}</strong>
                    {puede.abonar && abiertas(c) && (
                      <Button tamano="sm" variante="secondary" icono="wallet" onClick={() => abono.abrir({ cuenta: { ...c, cliente } })}>Abonar a esta</Button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card
        titulo="Últimos recibos"
        sinPadding
        acciones={recibos.length > 0 && <Link to={`/cartera/recibos?clienteId=${cliente.id}`} className="estado-cuenta__ver-todos">Ver todos</Link>}
      >
        <TablaRecibos
          recibos={recibos}
          mostrarCliente={false}
          onVer={(r) => setReciboAbierto(r.numero)}
          vacio={{ icono: 'file', titulo: 'Sin abonos', descripcion: 'Este cliente todavía no ha hecho abonos' }}
        />
      </Card>

      {puede.verCliente && <p className="estado-cuenta__enlace"><Link to={`/clientes/${cliente.id}`}>Ver la ficha del cliente</Link></p>}

      <Modal
        abierto={pdf.abierto}
        onClose={() => setPdf((p) => ({ ...p, abierto: false }))}
        titulo="Estado de cuenta"
        descripcion={`${cliente.nombre}${todas ? ' · incluye las ventas pagadas' : ''}`}
        tamano="lg"
        pie={(
          <>
            <Button variante="secondary" icono="download" cargando={pdf.ocupado === 'descargar'} onClick={() => conPdf('descargar', () => descargarEstadoCuenta(cliente.id, { todas }))}>Descargar</Button>
            <Button icono="printer" cargando={pdf.ocupado === 'imprimir'} onClick={() => conPdf('imprimir', async () => imprimirPdf(await obtenerEstadoCuentaPdf(cliente.id, { todas })))}>Imprimir</Button>
          </>
        )}
      >
        {pdf.abierto && <PdfVista cargar={() => obtenerEstadoCuentaPdf(cliente.id, { todas })} clave={clave} titulo="Vista previa del estado de cuenta" />}
      </Modal>

      <ReciboDetalleModal numero={reciboAbierto} onClose={() => setReciboAbierto(null)} onAnulado={recargar} />
      <FlujoAbono abono={abono} />

      <AgregarDeudaModal
        key={`deuda-${deuda.apertura}`}
        abierto={deuda.abierto}
        cliente={cliente}
        onClose={() => setDeuda((d) => ({ ...d, abierto: false }))}
        onAgregada={(_, mensaje) => {
          toast.exito(mensaje, { titulo: 'Deuda agregada' });
          setDeuda((d) => ({ ...d, abierto: false }));
          recargar();
        }}
      />
    </div>
  );
}

export default EstadoCuentaPage;
