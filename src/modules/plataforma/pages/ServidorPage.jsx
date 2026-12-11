import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import Table from '../../../components/Table/Table';
import BarraUso from '../../../components/BarraUso/BarraUso';
import GraficaDona from '../../../components/GraficaDona/GraficaDona';
import GraficaArea from '../../../components/GraficaArea/GraficaArea';
import { obtenerServidor } from '../services/plataforma.service';
import { formatoBytes, porcentaje } from '../../../utils/formatoBytes';
import { formatoNumero } from '../../../utils/formatoMoneda';
import { formatearFecha, haceCuanto } from '../../../utils/fechas';
import './ServidorPage.css';

// 93784 segundos → "1 d 2 h"
const duracion = (segundos) => {
  const d = Math.floor(segundos / 86400);
  const h = Math.floor((segundos % 86400) / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  if (d) return `${d} d ${h} h`;
  if (h) return `${h} h ${m} min`;
  return `${m} min`;
};

const diaCorto = (fecha) => `${fecha?.slice(8, 10)}/${fecha?.slice(5, 7)}`;

/**
 * Servidor: cuánto del VPS usa NexRide y cada almacén. Disco, memoria y procesador en vivo,
 * reparto del disco, crecimiento día a día (con la proyección de cuándo se llena) y el
 * espacio de cada almacén. La medición se guarda 5 minutos; "Medir ahora" la repite.
 */
function ServidorPage() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [pedido, setPedido] = useState({ version: 0, refrescar: false });
  const [midiendo, setMidiendo] = useState(false);

  useEffect(() => {
    let vigente = true;
    obtenerServidor(pedido.refrescar)
      .then((uso) => vigente && setDatos(uso))
      .catch((err) => vigente && setError(err))
      .finally(() => vigente && setMidiendo(false));
    return () => {
      vigente = false;
    };
  }, [pedido]);

  const medir = useCallback(() => {
    setError(null);
    setMidiendo(true);
    setPedido((p) => ({ version: p.version + 1, refrescar: true }));
  }, []);

  if (error && !datos) {
    return (
      <div className="servidor-nexoon">
        <PageHeader titulo="Servidor" />
        <EmptyState variante="error" descripcion={error.message} onReintentar={medir} />
      </div>
    );
  }

  if (!datos) {
    return (
      <div className="servidor-nexoon">
        <PageHeader titulo="Servidor" descripcion="Midiendo el servidor…" />
        <div className="servidor-nexoon__equipo">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} forma="rectangulo" alto="7rem" />)}
        </div>
        <Skeleton forma="rectangulo" alto="16rem" />
      </div>
    );
  }

  const { equipo, espacio, historial } = datos;
  const reparto = [
    { nombre: 'Base de datos de NexRide', valor: espacio.baseDeDatos },
    { nombre: 'Imágenes de NexRide', valor: espacio.archivos },
    { nombre: 'Sistema y otros programas', valor: espacio.otros },
    { nombre: 'Libre', valor: equipo.disco.libre }
  ];

  const columnas = [
    {
      clave: 'nombre',
      titulo: 'Almacén',
      principal: true,
      render: (e) => <Link to={`/plataforma/empresas/${e.uuid}`} className="servidor-nexoon__enlace" onClick={(ev) => ev.stopPropagation()}>{e.nombre}</Link>
    },
    { clave: 'bdBytes', titulo: 'Base de datos', alinear: 'derecha', render: (e) => formatoBytes(e.bdBytes) },
    { clave: 'archivosBytes', titulo: 'Imágenes', alinear: 'derecha', render: (e) => `${formatoBytes(e.archivosBytes)} (${formatoNumero(e.archivos)})` },
    { clave: 'total', titulo: 'Total', alinear: 'derecha', render: (e) => <strong>{formatoBytes(e.total)}</strong> },
    { clave: 'parte', titulo: '% de NexRide', alinear: 'derecha', ocultarEnMovil: true, render: (e) => `${porcentaje(e.total, espacio.nexride)} %` },
    {
      clave: 'crecimiento',
      titulo: historial.desde ? `Creció desde ${diaCorto(historial.desde)}` : 'Crecimiento',
      alinear: 'derecha',
      ocultarEnMovil: true,
      render: (e) => (e.crecimiento == null ? '—' : `${e.crecimiento >= 0 ? '+' : '−'}${formatoBytes(Math.abs(e.crecimiento))}`)
    }
  ];

  return (
    <div className="servidor-nexoon">
      <PageHeader
        titulo={equipo.plan ? `Servidor · ${equipo.plan}` : 'Servidor'}
        descripcion={`${equipo.sistema} · medido ${haceCuanto(datos.medidoEn)}`}
        acciones={<Button variante="secondary" icono="refresh" cargando={midiendo} onClick={medir}>Medir ahora</Button>}
      />

      <div className="servidor-nexoon__equipo">
        <Card className="servidor-nexoon__tarjeta">
          <BarraUso
            etiqueta="Disco"
            usado={equipo.disco.usado}
            maximo={equipo.disco.total}
            formato={formatoBytes}
            detalle={`Libres ${formatoBytes(equipo.disco.libre)}`}
          />
        </Card>
        <Card className="servidor-nexoon__tarjeta">
          <BarraUso
            etiqueta="Memoria RAM"
            usado={equipo.memoria.usada}
            maximo={equipo.memoria.total}
            formato={formatoBytes}
            detalle={`NexRide usa ${formatoBytes(equipo.memoria.nexride)}`}
          />
        </Card>
        <Card className="servidor-nexoon__tarjeta">
          <BarraUso
            etiqueta="Procesador"
            usado={equipo.procesador.uso}
            maximo={100}
            formato={(v) => `${Math.round(v)} %`}
            detalle={`${equipo.procesador.nucleos} núcleos · carga ${equipo.procesador.carga.join(' / ')}`}
          />
        </Card>
        <Card className="servidor-nexoon__tarjeta">
          <div className="servidor-nexoon__encendido">
            <span>Encendido</span>
            <strong>{duracion(equipo.encendido.servidor)}</strong>
            <small>NexRide: {duracion(equipo.encendido.nexride)} sin reiniciar</small>
          </div>
        </Card>
      </div>

      <div className="servidor-nexoon__fila">
        <Card titulo="¿Qué ocupa el disco?" descripcion={`NexRide ocupa ${formatoBytes(espacio.nexride)} (${porcentaje(espacio.nexride, equipo.disco.total)} % del disco)`}>
          <GraficaDona datos={reparto} tituloCentro="Disco" formatoValor={formatoBytes} etiqueta="Reparto del disco del servidor" />
        </Card>

        <Card
          titulo="Crecimiento"
          descripcion={historial.porDia == null
            ? 'Cada noche se guarda una foto del uso. Con dos o más días se calcula el ritmo.'
            : `Crece ${formatoBytes(Math.max(0, historial.porDia))} por día${historial.diasParaLlenarse != null ? ` · a este ritmo el disco se llena en ${formatoNumero(historial.diasParaLlenarse)} días` : ''}`}
        >
          {historial.puntos.length >= 2 ? (
            <GraficaArea
              datos={historial.puntos}
              series={[{ clave: 'discoUsado', nombre: 'Disco usado' }, { clave: 'nexride', nombre: 'NexRide', tipo: 'linea' }]}
              ejeX="fecha"
              formatoEjeX={diaCorto}
              formatoEtiqueta={formatearFecha}
              formatoValor={formatoBytes}
              formatoEjeY={(v) => formatoBytes(v, 0)}
              etiqueta="Crecimiento del uso del disco"
            />
          ) : (
            <EmptyState compacto icono="trending-up" titulo="Todavía no hay historial" descripcion={`Primera foto: ${historial.desde ? formatearFecha(historial.desde) : 'hoy'}. Vuelve mañana para ver el ritmo.`} />
          )}
        </Card>
      </div>

      <Card titulo="Espacio por almacén" descripcion="Base de datos (repartida por cantidad de registros) e imágenes de cada almacén" sinPadding>
        <Table
          columnas={columnas}
          datos={datos.empresas}
          vacio={{ titulo: 'Aún no hay almacenes' }}
        />
      </Card>

      <p className="servidor-nexoon__nota">
        Sin almacén: {formatoBytes(espacio.plataforma)} (tablas de la plataforma, auditoría y fotos de perfil) · {formatoNumero(espacio.cantidadArchivos)} archivos en total.
      </p>
    </div>
  );
}

export default ServidorPage;
