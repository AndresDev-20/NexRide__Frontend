import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Icon from '../../../components/Icon/Icon';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Table from '../../../components/Table/Table';
import Pagination from '../../../components/Pagination/Pagination';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import CheckExito from '../../../components/CheckExito/CheckExito';
import EmptyState from '../../../components/EmptyState/EmptyState';
import Skeleton from '../../../components/Skeleton/Skeleton';
import BuscadorConteo from '../components/BuscadorConteo/BuscadorConteo';
import ConteoProgreso from '../components/ConteoProgreso/ConteoProgreso';
import ConteoCaptura from '../components/ConteoCaptura/ConteoCaptura';
import SubirConteoModal from '../components/SubirConteoModal/SubirConteoModal';
import {
  obtenerConteo, listarProductosConteo, buscarCodigoConteo, guardarLineaConteo, quitarLineaConteo,
  descargarExcelConteo, aplicarConteo, cancelarConteo, ESTADOS_CONTEO, textoAlcance
} from '../services/conteos.service';
import { useListado } from '../../../hooks/useListado';
import { usePermiso } from '../../../hooks/usePermiso';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { formatearFechaHora } from '../../../utils/fechas';
import { formatoNumero } from '../../../utils/formatoMoneda';
import { cx } from '../../../utils/clases';
import './ConteoPage.css';

const MODOS = [
  { valor: 'cantidad', etiqueta: 'Escribir cantidad', icono: 'edit' },
  { valor: 'sumar', etiqueta: 'Cada escaneo suma 1', icono: 'plus' }
];

const FILTROS_ABIERTO = [
  { valor: 'sin_contar', etiqueta: 'Sin contar' },
  { valor: 'contados', etiqueta: 'Contados' },
  { valor: 'con_diferencia', etiqueta: 'Con diferencia' },
  { valor: 'todos', etiqueta: 'Todos' }
];
const FILTROS_CERRADO = [
  { valor: 'contados', etiqueta: 'Contados' },
  { valor: 'con_diferencia', etiqueta: 'Con diferencia' }
];

// +3 en verde, −2 en rojo, "Igual" en gris
function Diferencia({ valor }) {
  if (valor === null || valor === undefined) return <span className="conteo-page__nada">—</span>;
  if (valor === 0) return <Badge variante="neutral">Igual</Badge>;
  return <Badge variante={valor > 0 ? 'success' : 'danger'}>{valor > 0 ? '+' : '−'}{formatoNumero(Math.abs(valor))}</Badge>;
}

/**
 * Contenido del conteo cuando ya cargó. Aquí vive la lista de productos (su filtro inicial
 * depende del estado del conteo) y todo el flujo de contar, aplicar y cancelar.
 */
function ConteoVista({ conteo, recargarConteo }) {
  const toast = useToast();
  const puedeContar = usePermiso(PERMISOS.CONTEOS_CONTAR);
  const puedeAplicar = usePermiso(PERMISOS.CONTEOS_APLICAR);
  const abierto = conteo.estado === 'abierto';
  const contando = abierto && puedeContar;

  const [filtros, setFiltros] = useState({ id: conteo.id, estado: abierto ? 'sin_contar' : 'contados', q: '', page: 1 });
  const lista = useListado(listarProductosConteo, filtros);
  const { refrescar } = lista;

  const [modo, setModo] = useState('cantidad');
  const [seleccionado, setSeleccionado] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [ultimo, setUltimo] = useState(null);
  const [confirmar, setConfirmar] = useState(null); // 'aplicar' | 'cancelar' | { quitar: fila }
  const [procesando, setProcesando] = useState(false);
  const [subir, setSubir] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const [exito, setExito] = useState(null);
  const temporizador = useRef(null);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  const filtrar = (cambios) => setFiltros((f) => ({ ...f, ...cambios, page: 1 }));
  const buscar = useCallback((q) => setFiltros((f) => ({ ...f, q, page: 1 })), []);

  // Después de guardar: aviso del último contado, lista y avance al día (sin skeleton)
  const despuesDeContar = useCallback((linea) => {
    setUltimo({ ...linea, clave: Date.now() });
    refrescar();
    recargarConteo();
  }, [refrescar, recargarConteo]);

  // Escaneo: en modo "sumar" guarda de una; en modo "cantidad" muestra la tarjeta para escribirla
  const alEscanear = async (codigo) => {
    if (modo === 'sumar') {
      const linea = await guardarLineaConteo(conteo.id, { codigo, cantidad: 1, modo: 'sumar' });
      despuesDeContar(linea);
      return;
    }
    const producto = await buscarCodigoConteo(conteo.id, codigo);
    setSeleccionado({ ...producto, codigo });
  };

  // Otro código escaneado con la tarjeta abierta: se cambia de producto (sin guardar el anterior)
  const alEscanearEnCaptura = async (codigo) => {
    try {
      const producto = await buscarCodigoConteo(conteo.id, codigo);
      setSeleccionado({ ...producto, codigo });
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Sugerencias del buscador: productos del conteo por nombre, referencia, código o ubicación
  const buscarProductos = useCallback(
    (texto) => listarProductosConteo({ id: conteo.id, estado: 'todos', todosLosProductos: true, q: texto, limit: 8 }).then((r) => r.datos),
    [conteo.id]
  );

  // Producto elegido de las sugerencias: en modo "sumar" suma 1; si no, abre la tarjeta
  const alElegir = async (fila) => {
    if (modo !== 'sumar') {
      contarFila(fila);
      return;
    }
    try {
      const linea = await guardarLineaConteo(conteo.id, { productoId: fila.id, cantidad: 1, modo: 'sumar' });
      despuesDeContar(linea);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const contarFila = (fila) => {
    if (!contando) return;
    setSeleccionado({
      productoId: fila.id,
      nombre: fila.nombre,
      referencia: fila.referencia,
      ubicacion: fila.ubicacion,
      unidad: fila.unidad,
      imagenUrl: fila.imagenUrl,
      categoria: fila.categoria,
      enAlcance: fila.enAlcance,
      stockActual: fila.stockActual,
      contado: fila.contado,
      cantidad: fila.cantidad,
      presentacion: null
    });
  };

  const guardarCaptura = async ({ cantidad, modo: modoGuardar }) => {
    setGuardando(true);
    try {
      const datos = seleccionado.codigo
        ? { codigo: seleccionado.codigo, cantidad, modo: modoGuardar }
        : { productoId: seleccionado.productoId, cantidad, modo: modoGuardar };
      const linea = await guardarLineaConteo(conteo.id, datos);
      setSeleccionado(null);
      despuesDeContar(linea);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setGuardando(false);
    }
  };

  const descargar = async () => {
    setDescargando(true);
    try {
      await descargarExcelConteo(conteo);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDescargando(false);
    }
  };

  const ejecutar = async () => {
    setProcesando(true);
    try {
      if (confirmar === 'aplicar') {
        const aplicado = await aplicarConteo(conteo.id);
        setConfirmar(null);
        setSeleccionado(null);
        setUltimo(null);
        setExito({ titulo: 'Conteo aplicado', detalle: 'El stock quedó actualizado' });
        temporizador.current = setTimeout(() => setExito(null), 1800);
        setFiltros((f) => ({ ...f, estado: 'contados', page: 1 }));
        recargarConteo(aplicado);
      } else if (confirmar === 'cancelar') {
        const cancelado = await cancelarConteo(conteo.id);
        setConfirmar(null);
        toast.exito(`Conteo ${cancelado.numero} cancelado: el stock no cambió`);
        setFiltros((f) => ({ ...f, estado: 'contados', page: 1 }));
        recargarConteo(cancelado);
      } else if (confirmar?.quitar) {
        await quitarLineaConteo(conteo.id, confirmar.quitar.id);
        setConfirmar(null);
        toast.exito(`${confirmar.quitar.nombre} quedó sin contar`);
        refrescar();
        recargarConteo();
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setProcesando(false);
    }
  };

  const { resumen } = conteo;
  const columnas = [
    {
      clave: 'nombre',
      titulo: 'Producto',
      principal: true,
      render: (p) => (
        <span className="conteo-page__producto">
          <strong>{p.nombre}</strong>
          <small>{p.referencia}{p.ubicacion && ` · ${p.ubicacion}`}</small>
        </span>
      )
    },
    { clave: 'sistema', titulo: abierto ? 'En sistema' : 'Sistema al contar', alinear: 'derecha', render: (p) => formatoNumero(p.contado ? p.stockSistema : p.stockActual) },
    { clave: 'cantidad', titulo: 'Contado', alinear: 'derecha', render: (p) => (p.contado ? <strong>{formatoNumero(p.cantidad)}</strong> : <span className="conteo-page__nada">—</span>) },
    { clave: 'diferencia', titulo: abierto ? 'Diferencia' : 'Ajuste', alinear: 'derecha', render: (p) => <Diferencia valor={p.diferencia} /> },
    { clave: 'contadoPor', titulo: 'Contó', ocultarEnMovil: true, render: (p) => (p.contado ? <span className="conteo-page__producto">{p.contadoPor}<small>{formatearFechaHora(p.contadoEn)}</small></span> : '—') },
    ...(contando ? [{
      clave: 'acciones',
      titulo: '',
      acciones: true,
      render: (p) => (
        <span className="conteo-page__acciones-fila">
          <Button tamano="sm" variante={p.contado ? 'secondary' : 'primary'} icono={p.contado ? 'edit' : 'plus'} onClick={(e) => {
            e.stopPropagation();
            contarFila(p);
          }}>
            {p.contado ? 'Corregir' : 'Contar'}
          </Button>
          {p.contado && (
            <Button tamano="sm" variante="ghost" icono="trash" soloIcono aria-label={`Quitar ${p.nombre} del conteo`} onClick={(e) => {
              e.stopPropagation();
              setConfirmar({ quitar: p });
            }} />
          )}
        </span>
      )
    }] : [])
  ];

  const sinFiltros = !filtros.q;
  const vacio = {
    sin_contar: resumen.total === 0
      ? { icono: 'box', titulo: 'No hay productos en este conteo', descripcion: `${textoAlcance(conteo)} no tiene productos activos` }
      : { icono: 'check-circle', titulo: '¡Todo contado!', descripcion: 'No quedan productos por contar en este conteo' },
    contados: { icono: 'scan', titulo: 'Aún no hay productos contados', descripcion: abierto ? 'Escanea un producto o toca "Contar" en la lista' : 'Este conteo se cerró sin productos contados' },
    con_diferencia: { icono: 'check', titulo: 'Sin diferencias', descripcion: 'Lo contado coincide con el sistema' },
    todos: { icono: 'box', titulo: 'No hay productos', descripcion: 'No hay productos activos en el alcance de este conteo' }
  }[filtros.estado];

  return (
    <>
      <div className="conteo-page__info">
        <Badge variante={ESTADOS_CONTEO[conteo.estado].variante} punto pulso={abierto}>{ESTADOS_CONTEO[conteo.estado].etiqueta}</Badge>
        <span><Icon nombre="layers" tamano={14} /> {textoAlcance(conteo)}</span>
        <span><Icon nombre="user" tamano={14} /> Abierto por {conteo.creador?.nombre} · {formatearFechaHora(conteo.createdAt)}</span>
        {conteo.estado === 'aplicado' && <span><Icon nombre="check-circle" tamano={14} /> Aplicado por {conteo.aplicador?.nombre} · {formatearFechaHora(conteo.aplicadoEn)}</span>}
        {conteo.estado === 'cancelado' && (
          <span><Icon nombre="close" tamano={14} /> Cancelado por {conteo.cancelador?.nombre} · {formatearFechaHora(conteo.canceladoEn)}{conteo.motivoCancelacion && ` (${conteo.motivoCancelacion})`}</span>
        )}
      </div>
      {conteo.observaciones && <p className="conteo-page__nota">{conteo.observaciones}</p>}
      {abierto && resumen.total === 0 && (
        <p className="conteo-page__alerta" role="status">
          <Icon nombre="alert-triangle" tamano={18} />
          <span>
            Este conteo es solo de <strong>{textoAlcance(conteo)}</strong> y ahí no hay productos activos.
            Igual puedes escanear o buscar productos de otras categorías, o cancelarlo y abrir uno nuevo.
          </span>
        </p>
      )}

      <ConteoProgreso resumen={resumen} estado={conteo.estado} />

      <div className={cx('conteo-page__cuerpo', contando && 'conteo-page__cuerpo--contando')}>
        {contando && (
          <section className="conteo-page__panel" aria-label="Contar productos">
            <SegmentedControl opciones={MODOS} valor={modo} onCambiar={setModo} tamano="sm" etiqueta="Cómo contar" />
            <BuscadorConteo
              autoFocus
              buscar={buscarProductos}
              onCodigo={alEscanear}
              onSeleccionar={alElegir}
              placeholder="Escanea, o escribe el nombre, la referencia (SKU) o el código"
            />
            <p className="conteo-page__ayuda">
              {modo === 'sumar'
                ? 'Pasa cada unidad por el lector (o elígela de la lista): cada una suma 1. Una caja suma todas sus unidades.'
                : 'Escanea el producto o escribe su nombre y elígelo de la lista. Después escribe cuántos hay.'}
            </p>

            {seleccionado ? (
              <ConteoCaptura
                key={`${seleccionado.productoId}-${seleccionado.codigo ?? ''}`}
                producto={seleccionado}
                guardando={guardando}
                onGuardar={guardarCaptura}
                onCerrar={() => setSeleccionado(null)}
                onOtroCodigo={alEscanearEnCaptura}
              />
            ) : ultimo && (
              <div key={ultimo.clave} className="conteo-page__ultimo" role="status">
                <span className="conteo-page__ultimo-icono"><Icon nombre="check" tamano={20} /></span>
                <span className="conteo-page__ultimo-texto">
                  <strong>{ultimo.nombre}</strong>
                  <small>
                    {formatoNumero(ultimo.cantidad)} contado(s) · sistema {formatoNumero(ultimo.stockSistema)}
                    {ultimo.presentacion && ` · ${ultimo.presentacion.nombre} x ${ultimo.presentacion.unidades}`}
                  </small>
                </span>
                <Diferencia valor={ultimo.diferencia} />
              </div>
            )}

            <div className="conteo-page__papel">
              <span>¿Prefieres contar en papel o en Excel?</span>
              <div className="conteo-page__papel-botones">
                <Button tamano="sm" variante="secondary" icono="download" onClick={descargar} cargando={descargando}>Descargar hoja</Button>
                <Button tamano="sm" variante="secondary" icono="upload" onClick={() => setSubir(true)}>Subir hoja</Button>
              </div>
            </div>
          </section>
        )}

        <section className="conteo-page__lista" aria-label="Productos del conteo">
          <div className="conteo-page__filtros">
            <SegmentedControl
              opciones={abierto ? FILTROS_ABIERTO : FILTROS_CERRADO}
              valor={filtros.estado}
              onCambiar={(estado) => filtrar({ estado })}
              tamano="sm"
              etiqueta="Mostrar"
            />
            <SearchBar placeholder="Nombre, referencia, código o ubicación" onBuscar={buscar} className="conteo-page__buscador" />
          </div>
          <Table
            columnas={columnas}
            datos={lista.datos}
            cargando={lista.cargando}
            error={lista.error}
            onReintentar={lista.recargar}
            onFilaClick={contando ? contarFila : undefined}
            vacio={sinFiltros ? vacio : { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ningún producto coincide con la búsqueda' }}
          />
          <Pagination meta={lista.meta} onCambiar={(page) => setFiltros((f) => ({ ...f, page }))} />
        </section>
      </div>

      {abierto && puedeAplicar && (
        <div className="conteo-page__cierre">
          <Button variante="ghost" icono="close" onClick={() => setConfirmar('cancelar')}>Cancelar conteo</Button>
          <Button variante="success" icono="check" tamano="lg" onClick={() => setConfirmar('aplicar')} disabled={!resumen.contados}>
            Aplicar conteo
          </Button>
        </div>
      )}

      <ConfirmDialog
        abierto={confirmar === 'aplicar'}
        titulo="¿Aplicar el conteo?"
        variante="primary"
        textoConfirmar="Sí, aplicar"
        cargando={procesando}
        onConfirm={ejecutar}
        onCancel={() => setConfirmar(null)}
      >
        <ul className="conteo-page__confirmar">
          <li><Icon nombre="arrow-up" tamano={16} /> Suben {formatoNumero(resumen.entradas.productos)} producto(s): +{formatoNumero(resumen.entradas.unidades)} unidades</li>
          <li><Icon nombre="arrow-down" tamano={16} /> Bajan {formatoNumero(resumen.salidas.productos)} producto(s): −{formatoNumero(resumen.salidas.unidades)} unidades</li>
          {resumen.sinContar > 0 && <li><Icon nombre="info" tamano={16} /> {formatoNumero(resumen.sinContar)} sin contar: no cambian</li>}
        </ul>
        <p className="conteo-page__advertencia">Cada cambio queda en el kardex y no se puede deshacer. Si se vendió algo mientras contaban, se respeta.</p>
      </ConfirmDialog>

      <ConfirmDialog
        abierto={confirmar === 'cancelar'}
        titulo="¿Cancelar el conteo?"
        mensaje="Lo contado se guarda como historial, pero el stock no cambia. Un conteo cancelado no se puede volver a abrir."
        textoConfirmar="Sí, cancelar"
        textoCancelar="Volver"
        cargando={procesando}
        onConfirm={ejecutar}
        onCancel={() => setConfirmar(null)}
      />

      <ConfirmDialog
        abierto={Boolean(confirmar?.quitar)}
        titulo="¿Quitar del conteo?"
        mensaje={confirmar?.quitar ? `${confirmar.quitar.nombre} quedará sin contar. Lo puedes volver a contar cuando quieras.` : ''}
        textoConfirmar="Sí, quitar"
        cargando={procesando}
        onConfirm={ejecutar}
        onCancel={() => setConfirmar(null)}
      />

      {subir && (
        <SubirConteoModal
          conteo={conteo}
          onClose={() => setSubir(false)}
          onCargado={() => {
            setSubir(false);
            setFiltros((f) => ({ ...f, estado: 'contados', page: 1 }));
            recargarConteo();
          }}
        />
      )}

      <CheckExito visible={Boolean(exito)} titulo={exito?.titulo} detalle={exito?.detalle} />
    </>
  );
}

/**
 * Pantalla de un conteo: avance, contar (lector, lista o Excel) y aplicar o cancelar.
 * Cómoda en tablet: lector grande, teclado en pantalla y la lista al lado en horizontal.
 */
function ConteoPage() {
  const { id } = useParams();
  const [estado, setEstado] = useState({ id: null, conteo: null, error: null });

  // recargarConteo(conteo?): si llega el conteo (respuesta de aplicar o cancelar) se usa tal cual
  const recargarConteo = useCallback(async (conteo) => {
    try {
      const datos = conteo ?? await obtenerConteo(id);
      setEstado({ id, conteo: datos, error: null });
    } catch (error) {
      setEstado((previo) => ({ ...previo, id, error }));
    }
  }, [id]);

  useEffect(() => {
    let vigente = true;
    obtenerConteo(id)
      .then((conteo) => vigente && setEstado({ id, conteo, error: null }))
      .catch((error) => vigente && setEstado({ id, conteo: null, error }));
    return () => {
      vigente = false;
    };
  }, [id]);

  const { conteo, error } = estado;
  const cargando = estado.id !== id;

  return (
    <div className="conteo-page">
      <PageHeader
        titulo={conteo && !cargando ? conteo.nombre : 'Conteo de inventario'}
        descripcion={conteo && !cargando ? conteo.numero : undefined}
        volverA="/inventario/conteos"
      />
      {cargando && (
        <div className="conteo-page__cargando">
          <Skeleton lineas={2} />
          <Skeleton forma="rectangulo" alto="7rem" />
          <Skeleton forma="rectangulo" alto="16rem" />
        </div>
      )}
      {!cargando && error && !conteo && <EmptyState variante="error" descripcion={error.message} onReintentar={() => recargarConteo()} />}
      {!cargando && conteo && <ConteoVista key={conteo.id} conteo={conteo} recargarConteo={recargarConteo} />}
    </div>
  );
}

export default ConteoPage;
