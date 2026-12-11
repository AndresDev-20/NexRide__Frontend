import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Avatar from '../../../components/Avatar/Avatar';
import Button from '../../../components/Button/Button';
import Card from '../../../components/Card/Card';
import EmptyState from '../../../components/EmptyState/EmptyState';
import GraficaBarras from '../../../components/GraficaBarras/GraficaBarras';
import GraficaDona from '../../../components/GraficaDona/GraficaDona';
import Icon from '../../../components/Icon/Icon';
import Input from '../../../components/Input/Input';
import Pagination from '../../../components/Pagination/Pagination';
import RankingBarras from '../../../components/RankingBarras/RankingBarras';
import SearchBar from '../../../components/SearchBar/SearchBar';
import SegmentedControl from '../../../components/SegmentedControl/SegmentedControl';
import Select from '../../../components/Select/Select';
import Skeleton from '../../../components/Skeleton/Skeleton';
import StatCard from '../../../components/StatCard/StatCard';
import Switch from '../../../components/Switch/Switch';
import LineaTiempoAuditoria from '../components/LineaTiempoAuditoria/LineaTiempoAuditoria';
import DetalleAuditoria from '../components/DetalleAuditoria/DetalleAuditoria';
import {
  exportarAuditoria, listarAuditoria, obtenerOpcionesAuditoria, obtenerResumenAuditoria
} from '../services/auditoria.service';
import { useListado } from '../../../hooks/useListado';
import { useToast } from '../../../hooks/useToast';
import { formatoNumero } from '../../../utils/formatoMoneda';
import { formatearFechaLarga, hoyBogota, sumarDias } from '../../../utils/fechas';
import { cx } from '../../../utils/clases';
import { TIPOS } from '../utils/auditoria';
import './AuditoriaPage.css';

// Filtros que viven en la URL (así se puede compartir o volver atrás sin perderlos)
const CLAVES = ['q', 'desde', 'hasta', 'usuarioId', 'modulo', 'accion', 'tipo', 'entidad', 'entidadId', 'delicadas', 'page'];
const LIMITE = 25;

// Periodos rápidos → rango de fechas
const periodos = () => {
  const hoy = hoyBogota();
  return {
    hoy: { desde: hoy, hasta: hoy },
    semana: { desde: sumarDias(hoy, -6), hasta: hoy },
    mes: { desde: sumarDias(hoy, -29), hasta: hoy },
    todo: { desde: '', hasta: '' }
  };
};

const diaCorto = (dia) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
const acciones = (n) => `${formatoNumero(n)} ${Number(n) === 1 ? 'acción' : 'acciones'}`;

/**
 * Auditoría: quién hizo qué, cuándo y desde dónde.
 * - Tarjetas: acciones de hoy, usuarios activos hoy, acciones delicadas e ingresos fallidos de
 *   la semana (las dos últimas filtran al tocarlas).
 * - Gráficas de los últimos 30 días: actividad por día, por módulo y quién hace más.
 * - Línea de tiempo por día con filtros (periodo, usuario, módulo, tipo, acción, delicadas, búsqueda).
 * - Al tocar una acción se abre el detalle con el antes y el después.
 * Se puede llegar filtrado, por ejemplo desde una venta: ?entidad=ventas&entidadId=12
 */
function AuditoriaPage() {
  const toast = useToast();
  const [parametros, setParametros] = useSearchParams();
  const filtros = useMemo(
    () => Object.fromEntries(CLAVES.map((clave) => [clave, parametros.get(clave) ?? ''])),
    [parametros]
  );
  const [resumen, setResumen] = useState(null);
  const [errorResumen, setErrorResumen] = useState(null);
  const [opciones, setOpciones] = useState(null);
  const [seleccionado, setSeleccionado] = useState(null);
  const [exportando, setExportando] = useState(false);
  const [reinicio, setReinicio] = useState(0);

  const consulta = useMemo(() => ({ ...filtros, page: filtros.page || 1, limit: LIMITE }), [filtros]);
  const { datos, meta, cargando, error, recargar } = useListado(listarAuditoria, consulta);

  useEffect(() => {
    let vigente = true;
    obtenerResumenAuditoria(30)
      .then((r) => vigente && setResumen(r))
      .catch((err) => vigente && setErrorResumen(err));
    obtenerOpcionesAuditoria().then((o) => vigente && setOpciones(o)).catch(() => {});
    return () => {
      vigente = false;
    };
  }, []);

  // Cambia filtros en la URL; cualquier cambio vuelve a la página 1
  const cambiar = useCallback((cambios) => {
    setParametros((actuales) => {
      const nuevos = new URLSearchParams(actuales);
      Object.entries({ page: '', ...cambios }).forEach(([clave, valor]) => {
        if (valor === '' || valor === null || valor === undefined || valor === false) nuevos.delete(clave);
        else nuevos.set(clave, String(valor));
      });
      return nuevos;
    });
  }, [setParametros]);

  const buscar = useCallback((q) => cambiar({ q }), [cambiar]);
  const limpiar = () => {
    setParametros(new URLSearchParams());
    setReinicio((n) => n + 1);
  };

  const rangos = periodos();
  const periodoActivo = Object.keys(rangos).find((p) => rangos[p].desde === filtros.desde && rangos[p].hasta === filtros.hasta) ?? 'personalizado';
  const hayFiltros = CLAVES.some((c) => c !== 'page' && filtros[c]);
  const historialDe = filtros.entidad && filtros.entidadId;
  const referencia = historialDe ? datos[0]?.referencia : null;
  const entidadEtiqueta = opciones?.entidades.find((e) => e.valor === filtros.entidad)?.etiqueta ?? filtros.entidad;

  const exportar = async () => {
    setExportando(true);
    try {
      await exportarAuditoria(filtros);
      toast.exito('Se descargó el Excel con los filtros actuales', { titulo: 'Auditoría exportada' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExportando(false);
    }
  };

  const tarjeta = (activa, alTocar, contenido) => (
    <button type="button" className={cx('auditoria__tarjeta', activa && 'auditoria__tarjeta--activa')} onClick={alTocar} aria-pressed={activa}>
      {contenido}
    </button>
  );

  return (
    <div className="auditoria">
      <PageHeader
        titulo="Auditoría"
        descripcion="Quién hizo qué, cuándo y desde dónde. Nada se puede borrar de aquí."
        acciones={<Button variante="secondary" icono="download" onClick={exportar} cargando={exportando}>Exportar a Excel</Button>}
      />

      <section className="auditoria__resumen" aria-label="Resumen">
        {tarjeta(periodoActivo === 'hoy' && !filtros.delicadas && !filtros.accion, () => cambiar({ ...rangos.hoy, delicadas: '', accion: '' }), (
          <StatCard titulo="Acciones de hoy" valor={resumen?.hoy ?? 0} icono="history" cargando={!resumen} />
        ))}
        {tarjeta(false, () => cambiar(rangos.hoy), (
          <StatCard titulo="Usuarios activos hoy" valor={resumen?.usuariosHoy ?? 0} icono="users" color="accent" cargando={!resumen} />
        ))}
        {tarjeta(filtros.delicadas === 'true', () => cambiar({ ...rangos.semana, delicadas: 'true', accion: '' }), (
          <StatCard titulo="Delicadas esta semana" valor={resumen?.delicadasSemana ?? 0} icono="alert-triangle" color="warning" cargando={!resumen} />
        ))}
        {tarjeta(filtros.accion === 'login_fallido', () => cambiar({ ...rangos.semana, accion: 'login_fallido', delicadas: '' }), (
          <StatCard titulo="Ingresos fallidos (7 días)" valor={resumen?.fallidosSemana ?? 0} icono="lock" color="danger" cargando={!resumen} />
        ))}
      </section>

      <section className="auditoria__graficas" aria-label="Gráficas de los últimos 30 días">
        <Card titulo="Actividad de los últimos 30 días" descripcion={resumen ? `${acciones(resumen.semana)} en los últimos 7 días` : undefined} className="auditoria__grafica auditoria__grafica--ancha">
          {errorResumen && <EmptyState variante="error" compacto descripcion={errorResumen.message} />}
          {!resumen && !errorResumen && <Skeleton forma="rectangulo" alto="15rem" />}
          {resumen && (
            <GraficaBarras
              datos={resumen.porDia}
              ejeX="dia"
              clave="total"
              nombre="Acciones"
              formatoEjeX={diaCorto}
              formatoEtiqueta={formatearFechaLarga}
              formatoValor={acciones}
              formatoEjeY={formatoNumero}
              resaltarUltimo
              etiqueta="Acciones por día"
            />
          )}
        </Card>
        <Card titulo="Por módulo" className="auditoria__grafica">
          {!resumen && !errorResumen && <Skeleton forma="circulo" ancho="10rem" alto="10rem" />}
          {resumen && (resumen.porModulo.length
            ? <GraficaDona datos={resumen.porModulo.map((m) => ({ nombre: m.etiqueta, valor: m.total }))} tituloCentro="Acciones" formatoValor={formatoNumero} etiqueta="Acciones por módulo" />
            : <EmptyState compacto icono="chart" titulo="Sin actividad" />)}
        </Card>
        <Card titulo="Quién hace más" className="auditoria__grafica">
          {!resumen && !errorResumen && <Skeleton lineas={4} />}
          {resumen && (resumen.porUsuario.length
            ? (
              <RankingBarras
                formatoValor={formatoNumero}
                items={resumen.porUsuario.map((u) => ({
                  id: u.id,
                  titulo: u.nombre,
                  subtitulo: `${u.total === 1 ? 'acción' : 'acciones'} en 30 días`,
                  valor: u.total,
                  avatar: <Avatar nombre={u.nombre} tamano="sm" />,
                  enlace: `/administracion/auditoria?usuarioId=${u.id}`
                }))}
              />
            )
            : <EmptyState compacto icono="users" titulo="Sin actividad" />)}
        </Card>
      </section>

      <Card className="auditoria__principal">
        {historialDe && (
          <div className="auditoria__historial" role="status">
            <Icon nombre="history" tamano={18} />
            <span>Historial de <strong>{entidadEtiqueta}{referencia ? `: ${referencia}` : ` #${filtros.entidadId}`}</strong></span>
            <Button variante="ghost" tamano="sm" icono="close" onClick={() => cambiar({ entidad: '', entidadId: '' })}>Ver todo</Button>
          </div>
        )}

        <div className="auditoria__filtros" key={reinicio}>
          <SearchBar
            valorInicial={filtros.q}
            onBuscar={buscar}
            placeholder="Usuario, número de venta, producto, IP…"
            className="auditoria__buscador"
          />
          <SegmentedControl
            etiqueta="Periodo"
            valor={periodoActivo}
            onCambiar={(p) => p !== 'personalizado' && cambiar(rangos[p])}
            className="auditoria__periodos"
            opciones={[
              { valor: 'hoy', etiqueta: 'Hoy' },
              { valor: 'semana', etiqueta: '7 días' },
              { valor: 'mes', etiqueta: '30 días' },
              { valor: 'todo', etiqueta: 'Todo' }
            ]}
          />
          <div className="auditoria__campos">
            <Input etiqueta="Desde" type="date" value={filtros.desde} max={filtros.hasta || undefined} onChange={(e) => cambiar({ desde: e.target.value })} />
            <Input etiqueta="Hasta" type="date" value={filtros.hasta} min={filtros.desde || undefined} onChange={(e) => cambiar({ hasta: e.target.value })} />
            <Select
              etiqueta="Usuario"
              placeholder="Todos"
              value={filtros.usuarioId}
              onChange={(e) => cambiar({ usuarioId: e.target.value })}
              opciones={(opciones?.usuarios ?? []).map((u) => ({ valor: String(u.id), etiqueta: u.nombre }))}
            />
            <Select
              etiqueta="Módulo"
              placeholder="Todos"
              value={filtros.modulo}
              onChange={(e) => cambiar({ modulo: e.target.value })}
              opciones={opciones?.modulos ?? []}
            />
            <Select
              etiqueta="Tipo"
              placeholder="Todos"
              value={filtros.tipo}
              onChange={(e) => cambiar({ tipo: e.target.value })}
              opciones={Object.entries(TIPOS).map(([valor, t]) => ({ valor, etiqueta: t.etiqueta }))}
            />
            <Select
              etiqueta="Acción"
              placeholder="Todas"
              value={filtros.accion}
              onChange={(e) => cambiar({ accion: e.target.value })}
              opciones={opciones?.acciones ?? []}
            />
          </div>
          <div className="auditoria__opciones">
            <Switch
              etiqueta="Solo acciones delicadas"
              descripcion="Anulaciones, borrados, ajustes de stock, precios, permisos y contraseñas"
              checked={filtros.delicadas === 'true'}
              onChange={(e) => cambiar({ delicadas: e.target.checked ? 'true' : '' })}
            />
            {hayFiltros && <Button variante="ghost" tamano="sm" icono="refresh" onClick={limpiar}>Quitar filtros</Button>}
          </div>
        </div>

        <div className="auditoria__leyenda" aria-label="Colores">
          {Object.entries(TIPOS).map(([tipo, t]) => (
            <span key={tipo} className={cx('auditoria__color', `auditoria__color--${tipo}`)}>{t.etiqueta}</span>
          ))}
          {meta && <span className="auditoria__total">{acciones(meta.total)}</span>}
        </div>

        <LineaTiempoAuditoria
          registros={datos}
          cargando={cargando}
          error={error}
          onReintentar={recargar}
          onAbrir={setSeleccionado}
          seleccionado={seleccionado?.id}
          vacio={hayFiltros
            ? { icono: 'search', titulo: 'Sin resultados', descripcion: 'Ninguna acción coincide con los filtros' }
            : { icono: 'history', titulo: 'Aún no hay acciones', descripcion: 'Aquí aparecerá todo lo que se haga en el sistema' }}
        />
        <Pagination meta={meta} onCambiar={(page) => cambiar({ page: page > 1 ? page : '' })} />
      </Card>

      <DetalleAuditoria
        registro={seleccionado}
        onClose={() => setSeleccionado(null)}
        onVerHistorial={(r) => {
          setSeleccionado(null);
          cambiar({ entidad: r.entidad, entidadId: r.entidadId, desde: '', hasta: '', q: '', accion: '', tipo: '', modulo: '', usuarioId: '', delicadas: '' });
          setReinicio((n) => n + 1);
        }}
      />
    </div>
  );
}

export default AuditoriaPage;
