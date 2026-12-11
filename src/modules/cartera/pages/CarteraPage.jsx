import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import Card from '../../../components/Card/Card';
import Badge from '../../../components/Badge/Badge';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Checkbox from '../../../components/Checkbox/Checkbox';
import StatCard from '../../../components/StatCard/StatCard';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import SemaforoCuenta from '../../compras/components/SemaforoCuenta/SemaforoCuenta';
import ProgresoPago from '../../compras/components/ProgresoPago/ProgresoPago';
import EdadesCartera from '../components/EdadesCartera/EdadesCartera';
import FlujoAbono from '../components/FlujoAbono/FlujoAbono';
import { listarCuentasCobrar, listarCarteraClientes, obtenerResumenCartera, obtenerEdades } from '../services/cartera.service';
import { useAbono } from '../hooks/useAbono';
import { useListado } from '../../../hooks/useListado';
import { usePermiso } from '../../../hooks/usePermiso';
import { PERMISOS } from '../../../utils/permisos';
import { formatoMoneda, formatoNumero } from '../../../utils/formatoMoneda';
import { formatearFecha } from '../../../utils/fechas';
import { cx } from '../../../utils/clases';
import { filtroDeEdad } from '../utils/edades';
import './CarteraPage.css';
import { esDeudaManual, nombreCuenta, origenCuenta } from '../utils/origenCuenta';

// Filtros de la vista "Por venta" → parámetros de la API
const FILTROS_VENTAS = {
  abiertas: { estado: 'abiertas' },
  vencida: { semaforo: 'vencida' },
  por_vencer: { semaforo: 'por_vencer' },
  pagadas: { estado: 'pagada' },
  todas: {}
};

/**
 * Cartera: lo que nos deben los clientes por ventas a crédito.
 * - Tarjetas (por cobrar, vencido, por vencer, abonado hoy): al tocarlas se filtra.
 * - Edades de la cartera: al tocar un rango se ven esas cuentas.
 * - Dos vistas: por cliente (saldo total, vencido, mora) y por venta (cada cuenta con su semáforo).
 * - Abonar desde la fila (a la venta o el abono general del cliente).
 * Se puede llegar filtrado: /cartera?filtro=vencida
 */
function CarteraPage() {
  const navegar = useNavigate();
  const puedeAbonar = usePermiso(PERMISOS.CARTERA_ABONAR);
  const [parametros] = useSearchParams();
  const filtroInicial = FILTROS_VENTAS[parametros.get('filtro')] ? parametros.get('filtro') : 'abiertas';

  const [filtros, setFiltros] = useState({ vista: 'clientes', filtro: filtroInicial, edad: null, q: '', page: 1 });
  const [resumen, setResumen] = useState(null);
  const [edades, setEdades] = useState(null);

  const servicio = useCallback(({ vista, filtro, edad, ...resto }) => {
    if (vista === 'clientes') return listarCarteraClientes({ ...resto, soloVencidos: filtro === 'vencida' ? 'true' : undefined });
    return listarCuentasCobrar({ ...resto, ...(edad ? filtroDeEdad(edad) : FILTROS_VENTAS[filtro]) });
  }, []);
  const { datos, meta, cargando, error, recargar } = useListado(servicio, filtros);

  // El resumen y las edades se vuelven a pedir cuando cambia el listado (por ejemplo después de un abono)
  useEffect(() => {
    let vigente = true;
    obtenerResumenCartera().then((r) => vigente && setResumen(r)).catch(() => {});
    obtenerEdades().then((e) => vigente && setEdades(e)).catch(() => {});
    return () => {
      vigente = false;
    };
  }, [datos]);

  const abono = useAbono({ onRegistrado: recargar });

  // "Por cliente" solo filtra por vencido; los demás filtros pasan a "Por venta"
  const verFiltro = (filtro) => setFiltros((f) => ({
    ...f,
    filtro,
    edad: null,
    page: 1,
    vista: f.vista === 'clientes' && !['abiertas', 'vencida'].includes(filtro) ? 'ventas' : f.vista
  }));
  const verEdad = (edad) => setFiltros((f) => ({ ...f, edad, filtro: 'abiertas', vista: edad ? 'ventas' : f.vista, page: 1 }));
  const verVista = (vista) => setFiltros((f) => ({
    ...f,
    vista,
    page: 1,
    edad: vista === 'clientes' ? null : f.edad,
    filtro: vista === 'clientes' && !['abiertas', 'vencida'].includes(f.filtro) ? 'abiertas' : f.filtro
  }));
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);

  const botonAbonar = (destino) => (
    <Button
      tamano="sm"
      icono="wallet"
      onClick={(e) => {
        e.stopPropagation();
        abono.abrir(destino);
      }}
    >
      Abonar
    </Button>
  );

  const columnasClientes = [
    {
      clave: 'cliente',
      titulo: 'Cliente',
      principal: true,
      render: (c) => (
        <span className="cartera__nombre">
          <strong>{c.nombre}</strong>
          <small>{c.tipoDocumento} {c.documento} · {formatoNumero(c.cuentas)} venta{c.cuentas === 1 ? '' : 's'}</small>
        </span>
      )
    },
    {
      clave: 'vencido',
      titulo: 'Vencido',
      alinear: 'derecha',
      render: (c) => (c.vencido > 0
        ? <span className="cartera__vencido"><strong className="tabular">{formatoMoneda(c.vencido)}</strong><Badge variante="danger" punto pulso>{formatoNumero(c.diasMayorMora)} días de mora</Badge></span>
        : <Badge variante="success" punto>Al día</Badge>)
    },
    { clave: 'proximo', titulo: 'Próximo vencimiento', ocultarEnMovil: true, render: (c) => formatearFecha(c.proximoVencimiento) },
    { clave: 'saldo', titulo: 'Debe', alinear: 'derecha', render: (c) => <strong className="tabular cartera__saldo">{formatoMoneda(c.saldo)}</strong> },
    ...(puedeAbonar ? [{ clave: 'acciones', titulo: '', acciones: true, render: (c) => botonAbonar({ cliente: { id: c.id, nombre: c.nombre } }) }] : [])
  ];

  const columnasVentas = [
    {
      clave: 'cliente',
      titulo: 'Cliente',
      principal: true,
      render: (c) => (
        <span className="cartera__nombre">
          <strong>{c.cliente?.nombre}</strong>
          <small>{nombreCuenta(c)} · {formatearFecha(origenCuenta(c).fecha)}{esDeudaManual(c) && <> · <em className="cartera__concepto">{c.concepto}</em></>}</small>
        </span>
      )
    },
    {
      clave: 'semaforo',
      titulo: 'Vence',
      render: (c) => (
        <span className="cartera__vence">
          <SemaforoCuenta cuenta={c} />
          <small>{formatearFecha(c.fechaVencimiento)}</small>
        </span>
      )
    },
    {
      clave: 'progreso',
      titulo: 'Pagado',
      ocultarEnMovil: true,
      render: (c) => <span className="cartera__progreso"><ProgresoPago total={c.total} saldo={c.saldo} compacto /></span>
    },
    {
      clave: 'saldo',
      titulo: 'Saldo',
      alinear: 'derecha',
      render: (c) => (
        <span className="cartera__saldo-venta">
          <strong className="tabular">{formatoMoneda(c.saldo)}</strong>
          <small className="tabular">de {formatoMoneda(c.total)}</small>
        </span>
      )
    },
    ...(puedeAbonar ? [{
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (c) => ['pendiente', 'parcial'].includes(c.estado) && botonAbonar({ cuenta: c })
    }] : [])
  ];

  // Tarjeta que filtra al tocarla
  const tarjeta = (filtro, contenido) => (
    <button
      type="button"
      className={cx('cartera__tarjeta', !filtros.edad && filtros.filtro === filtro && 'cartera__tarjeta--activa')}
      onClick={() => verFiltro(filtro)}
      aria-pressed={!filtros.edad && filtros.filtro === filtro}
    >
      {contenido}
    </button>
  );

  const porCliente = filtros.vista === 'clientes';
  const sinFiltro = filtros.filtro === 'abiertas' && !filtros.edad && !filtros.q;
  const etiquetaEdad = edades?.rangos.find((r) => r.rango === filtros.edad)?.etiqueta;

  return (
    <div className="cartera">
      <PageHeader
        titulo="Cartera"
        descripcion="Lo que nos deben los clientes por ventas a crédito"
        acciones={<Button variante="secondary" icono="file" onClick={() => navegar('/cartera/recibos')}>Recibos de abono</Button>}
      />

      <section className="cartera__resumen" aria-label="Resumen">
        {tarjeta('abiertas', (
          <StatCard titulo={`Por cobrar · ${formatoNumero(resumen?.clientes ?? 0)} cliente(s)`} valor={resumen?.porCobrar ?? 0} formato="moneda" icono="wallet" cargando={!resumen} />
        ))}
        {tarjeta('vencida', (
          <StatCard titulo={`Vencido · ${formatoNumero(resumen?.cuentasVencidas ?? 0)} venta(s)`} valor={resumen?.vencido ?? 0} formato="moneda" icono="alert-circle" color="danger" cargando={!resumen} />
        ))}
        {tarjeta('por_vencer', (
          <StatCard titulo={`Vence en ${resumen?.diasPorVencer ?? 7} días · ${formatoNumero(resumen?.cuentasPorVencer ?? 0)}`} valor={resumen?.porVencer ?? 0} formato="moneda" icono="clock" color="warning" cargando={!resumen} />
        ))}
        <button type="button" className="cartera__tarjeta" onClick={() => navegar('/cartera/recibos?periodo=hoy')}>
          <StatCard titulo={`Abonado hoy · ${formatoNumero(resumen?.recibosHoy ?? 0)} recibo(s)`} valor={resumen?.abonadoHoy ?? 0} formato="moneda" icono="check-circle" color="success" cargando={!resumen} />
        </button>
      </section>

      <Card titulo="Edades de la cartera" descripcion="Cuánto tiempo lleva vencido lo que nos deben. Toca un rango para ver esas ventas">
        <EdadesCartera edades={edades} cargando={!edades} activo={filtros.edad} onEscoger={verEdad} />
      </Card>

      <div className="cartera__filtros">
        <SegmentedControl
          etiqueta="Agrupar"
          valor={filtros.vista}
          onCambiar={verVista}
          opciones={[{ valor: 'clientes', etiqueta: 'Por cliente', icono: 'users' }, { valor: 'ventas', etiqueta: 'Por venta', icono: 'receipt' }]}
        />
        <SearchBar placeholder={porCliente ? 'Nombre o documento del cliente' : 'Cliente, documento o número de venta'} onBuscar={buscar} />
        {porCliente ? (
          <Checkbox
            etiqueta="Solo con saldo vencido"
            checked={filtros.filtro === 'vencida'}
            onChange={(e) => verFiltro(e.target.checked ? 'vencida' : 'abiertas')}
          />
        ) : (
          <SegmentedControl
            etiqueta="Ver"
            valor={filtros.edad ? null : filtros.filtro}
            onCambiar={verFiltro}
            opciones={[
              { valor: 'abiertas', etiqueta: 'Abiertas' },
              { valor: 'vencida', etiqueta: 'Vencidas', contador: resumen?.cuentasVencidas || undefined },
              { valor: 'por_vencer', etiqueta: 'Por vencer', contador: resumen?.cuentasPorVencer || undefined },
              { valor: 'pagadas', etiqueta: 'Pagadas' },
              { valor: 'todas', etiqueta: 'Todas' }
            ]}
          />
        )}
      </div>

      {filtros.edad && (
        <p className="cartera__filtro-edad" role="status">
          Ventas con <strong>{etiquetaEdad?.toLowerCase()}</strong>{filtros.edad === 'corriente' ? '' : ' de vencidas'}
          <Button variante="ghost" tamano="sm" icono="close" onClick={() => verEdad(null)}>Quitar filtro</Button>
        </p>
      )}

      <Table
        key={filtros.vista}
        columnas={porCliente ? columnasClientes : columnasVentas}
        datos={datos}
        cargando={cargando}
        error={error}
        onReintentar={recargar}
        onFilaClick={(fila) => navegar(porCliente ? `/cartera/clientes/${fila.id}` : `/cartera/cuentas/${fila.id}`)}
        vacio={sinFiltro
          ? { icono: 'check-circle', titulo: 'Nadie nos debe', descripcion: 'Las ventas a crédito aparecen aquí hasta que el cliente termina de pagarlas' }
          : { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ninguna cuenta coincide con el filtro' }}
      />
      <Pagination meta={meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />

      <FlujoAbono abono={abono} />
    </div>
  );
}

export default CarteraPage;
