import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import StatCard from '../../../components/StatCard/StatCard';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import BarraUso from '../../../components/BarraUso/BarraUso';
import { obtenerResumen } from '../services/plataforma.service';
import { formatoNumero } from '../../../utils/formatoMoneda';
import { formatoBytes } from '../../../utils/formatoBytes';
import { haceCuanto } from '../../../utils/fechas';
import './TableroPage.css';

/**
 * Inicio del panel de Nexoon: lo importante para administrar la plataforma. No muestra ventas
 * ni datos del negocio de los clientes: almacenes, usuarios, espacio en el servidor, quién
 * ocupa más, quién dejó de entrar, ingresos fallidos y soporte abierto.
 */
function TableroPage() {
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    obtenerResumen()
      .then((resumen) => vigente && setDatos(resumen))
      .catch((err) => vigente && setError(err));
    return () => {
      vigente = false;
    };
  }, [version]);

  const cargar = useCallback(() => {
    setError(null);
    setVersion((v) => v + 1);
  }, []);

  const cargando = !datos && !error;

  if (error && !datos) {
    return (
      <div className="tablero-nexoon">
        <PageHeader titulo="Inicio" descripcion="Cómo va NexRide" />
        <EmptyState variante="error" descripcion={error.message} onReintentar={cargar} />
      </div>
    );
  }

  const servidor = datos?.servidor;

  return (
    <div className="tablero-nexoon">
      <PageHeader
        titulo="Inicio"
        descripcion="Cómo va NexRide: almacenes, uso y servidor"
        acciones={<Button variante="secondary" icono="refresh" onClick={cargar}>Actualizar</Button>}
      />

      <div className="tablero-nexoon__cifras">
        <StatCard titulo="Almacenes activos" valor={datos?.empresas.activas} icono="store" cargando={cargando} />
        <StatCard titulo="Suspendidos" valor={datos?.empresas.suspendidas} icono="lock" color="warning" cargando={cargando} />
        <StatCard titulo="Usuarios" valor={datos?.usuarios.total} icono="users" color="accent" cargando={cargando} />
        <StatCard titulo="Entraron esta semana" valor={datos?.usuarios.activosSemana} icono="user" color="success" cargando={cargando} />
      </div>

      {datos && (
        <div className="tablero-nexoon__avisos">
          <span className="tablero-nexoon__aviso tablero-nexoon__aviso--neutral">
            {formatoNumero(datos.empresas.nuevasMes)} almacén(es) nuevo(s) este mes
          </span>
          {datos.soporteAbierto > 0 && (
            <Link to="/plataforma/soporte" className="tablero-nexoon__aviso tablero-nexoon__aviso--info">
              {formatoNumero(datos.soporteAbierto)} sesión(es) de soporte abierta(s)
            </Link>
          )}
          {datos.ingresosFallidosSemana > 0 && (
            <span className="tablero-nexoon__aviso tablero-nexoon__aviso--danger">
              {formatoNumero(datos.ingresosFallidosSemana)} ingresos fallidos en 7 días
            </span>
          )}
        </div>
      )}

      <div className="tablero-nexoon__listas">
        <Card
          titulo={servidor?.plan ? `Servidor · ${servidor.plan}` : 'Servidor'}
          descripcion={servidor ? `Medido ${haceCuanto(servidor.medidoEn)}` : undefined}
          acciones={<Link to="/plataforma/servidor" className="tablero-nexoon__ver">Ver detalle</Link>}
        >
          {cargando && <Skeleton lineas={4} />}
          {servidor && (
            <div className="tablero-nexoon__servidor">
              <BarraUso
                etiqueta="Disco"
                usado={servidor.disco.usado}
                maximo={servidor.disco.total}
                formato={formatoBytes}
                detalle={`NexRide ocupa ${formatoBytes(servidor.nexride)} · libres ${formatoBytes(servidor.disco.libre)}`}
              />
              <BarraUso etiqueta="Memoria RAM" usado={servidor.memoria.usada} maximo={servidor.memoria.total} formato={formatoBytes} />
              <BarraUso etiqueta="Procesador" usado={servidor.procesador} maximo={100} formato={(v) => `${Math.round(v)} %`} />
            </div>
          )}
        </Card>

        <Card titulo="Los que más espacio ocupan" descripcion="Base de datos e imágenes de cada almacén">
          {cargando && <Skeleton lineas={4} />}
          {datos && (datos.masEspacio.length ? (
            <ol className="tablero-nexoon__lista">
              {datos.masEspacio.map((e) => (
                <li key={e.uuid} className="tablero-nexoon__fila">
                  <Link to={`/plataforma/empresas/${e.uuid}`} className="tablero-nexoon__nombre">{e.nombre}</Link>
                  <span className="tablero-nexoon__valor tabular">{formatoBytes(e.bytes)}</span>
                </li>
              ))}
            </ol>
          ) : <EmptyState compacto icono="database" titulo="Aún no hay almacenes" />)}
        </Card>

        <Card titulo="Almacenes por plan">
          {cargando && <Skeleton lineas={3} />}
          {datos && (
            <ul className="tablero-nexoon__lista">
              {datos.porPlan.map((p) => (
                <li key={p.codigo} className="tablero-nexoon__fila">
                  <Link to="/plataforma/planes" className="tablero-nexoon__nombre">{p.nombre}</Link>
                  <span className="tablero-nexoon__valor tabular">{formatoNumero(p.empresas)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card titulo="Sin actividad" descripcion="Nadie ha entrado en 14 días o más">
          {cargando && <Skeleton lineas={4} />}
          {datos && (datos.sinActividad.length ? (
            <ul className="tablero-nexoon__lista">
              {datos.sinActividad.map((e) => (
                <li key={e.uuid} className="tablero-nexoon__fila">
                  <Link to={`/plataforma/empresas/${e.uuid}`} className="tablero-nexoon__nombre">{e.nombre}</Link>
                  <span className="tablero-nexoon__valor">{e.ultimaActividad ? haceCuanto(e.ultimaActividad) : 'Nunca'}</span>
                </li>
              ))}
            </ul>
          ) : <EmptyState compacto icono="check-circle" titulo="Todos están usando NexRide" />)}
        </Card>
      </div>
    </div>
  );
}

export default TableroPage;
