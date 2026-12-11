import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Card from '../../../components/Card/Card';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Select from '../../../components/Select/Select';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import EmpresaFormModal from '../components/EmpresaFormModal';
import ClaveTemporalModal from '../components/ClaveTemporalModal';
import MotivoModal from '../components/MotivoModal';
import {
  obtenerEmpresa, listarPlanes, suspenderEmpresa, reactivarEmpresa, restablecerAdmin, cambiarPlan
} from '../services/plataforma.service';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import BarraUso from '../../../components/BarraUso/BarraUso';
import { formatoBytes } from '../../../utils/formatoBytes';
import { formatearFecha, formatearFechaHora, haceCuanto } from '../../../utils/fechas';
import './EmpresaDetallePage.css';

/**
 * Detalle de un almacén para el superadmin: datos, uso contra los límites del plan, espacio que
 * ocupa, plan, administradores y soporte. No muestra ventas ni datos del negocio del cliente.
 * Acciones: corregir datos, cambiar plan, suspender o reactivar, restablecer la contraseña
 * de un administrador (se muestra una sola vez) y entrar en modo soporte.
 */
function EmpresaDetallePage() {
  const { uuid } = useParams();
  const { entrarSoporte } = useAuth();
  const toast = useToast();
  const [empresa, setEmpresa] = useState(null);
  const [error, setError] = useState(null);
  const [planes, setPlanes] = useState([]);
  const [plan, setPlan] = useState('');
  // { tipo: 'editar' | 'suspender' | 'reactivar' | 'soporte' | 'restablecer' | 'plan', admin?, apertura }
  const [dialogo, setDialogo] = useState({ tipo: null, apertura: 0 });
  const [procesando, setProcesando] = useState(false);
  const [clave, setClave] = useState(null);

  const [version, setVersion] = useState(0);

  useEffect(() => {
    let vigente = true;
    obtenerEmpresa(uuid)
      .then((datos) => {
        if (!vigente) return;
        setEmpresa(datos);
        setPlan(datos.plan?.codigo ?? '');
      })
      .catch((err) => vigente && setError(err));
    return () => {
      vigente = false;
    };
  }, [uuid, version]);

  useEffect(() => {
    listarPlanes().then(setPlanes).catch(() => setPlanes([]));
  }, []);

  const cargar = useCallback(() => {
    setError(null);
    setVersion((v) => v + 1);
  }, []);

  const abrir = (tipo, extra = {}) => setDialogo({ tipo, ...extra, apertura: Date.now() });
  const cerrar = () => setDialogo((actual) => ({ ...actual, tipo: null }));

  // Ejecuta una acción, avisa y recarga el detalle
  const ejecutar = async (accion, mensaje) => {
    setProcesando(true);
    try {
      const resultado = await accion();
      if (mensaje) toast.exito(mensaje);
      cerrar();
      cargar();
      return resultado;
    } catch (err) {
      toast.error(err.message);
      return null;
    } finally {
      setProcesando(false);
    }
  };

  if (error) {
    return (
      <div className="empresa-nexoon">
        <PageHeader titulo="Almacén" volverA="/plataforma/empresas" />
        <EmptyState variante="error" descripcion={error.message} onReintentar={cargar} />
      </div>
    );
  }

  if (!empresa) {
    return (
      <div className="empresa-nexoon">
        <Skeleton alto="2.5rem" ancho="40%" />
        <div className="empresa-nexoon__grid">
          <Skeleton forma="rectangulo" alto="12rem" />
          <Skeleton forma="rectangulo" alto="12rem" />
        </div>
      </div>
    );
  }

  const activa = empresa.estado === 'activa';

  return (
    <div className="empresa-nexoon">
      <PageHeader
        titulo={empresa.nombre}
        descripcion={`Cliente desde ${formatearFecha(empresa.creadaEn)}`}
        volverA="/plataforma/empresas"
        acciones={(
          <>
            <Button variante="secondary" icono="edit" onClick={() => abrir('editar')}>Editar datos</Button>
            {activa
              ? <Button variante="secondary" icono="lock" onClick={() => abrir('suspender')}>Suspender</Button>
              : <Button variante="secondary" icono="refresh" onClick={() => abrir('reactivar')}>Reactivar</Button>}
            <Button icono="shield" onClick={() => abrir('soporte')}>Entrar en modo soporte</Button>
          </>
        )}
      />

      {!activa && (
        <div className="empresa-nexoon__suspendida" role="status">
          <Badge variante="danger" punto pulso>Suspendido</Badge>
          <span>
            Desde {formatearFechaHora(empresa.suspendidaEn)}. Motivo: {empresa.motivoSuspension || 'sin motivo'}.
            Nadie del almacén puede entrar.
          </span>
        </div>
      )}

      <Card
        titulo="Uso del plan"
        descripcion={`Plan ${empresa.plan?.nombre ?? '—'} · última actividad ${empresa.ultimaActividad ? haceCuanto(empresa.ultimaActividad) : 'nunca'}`}
      >
        <div className="empresa-nexoon__uso">
          <BarraUso etiqueta="Usuarios activos" usado={empresa.uso.usuarios} maximo={empresa.plan?.limites.usuarios} />
          <BarraUso etiqueta="Cajas activas" usado={empresa.uso.cajas} maximo={empresa.plan?.limites.cajas} />
          <BarraUso etiqueta="Productos" usado={empresa.uso.productos} maximo={empresa.plan?.limites.productos} />
          <div className="empresa-nexoon__cifra">
            <span>Espacio en el servidor</span>
            <strong className="tabular">{empresa.espacio != null ? formatoBytes(empresa.espacio) : '—'}</strong>
          </div>
        </div>
      </Card>

      <div className="empresa-nexoon__grid">
        <Card titulo="Datos">
          <dl className="empresa-nexoon__datos">
            <div><dt>Nombre</dt><dd>{empresa.nombre}</dd></div>
            <div><dt>NIT</dt><dd>{empresa.nit || '—'}</dd></div>
            <div><dt>Razón social</dt><dd>{empresa.razonSocial || '—'}</dd></div>
            <div><dt>Estado</dt><dd><Badge variante={activa ? 'success' : 'danger'} punto>{activa ? 'Activo' : 'Suspendido'}</Badge></dd></div>
          </dl>
        </Card>

        <Card titulo="Plan" descripcion={empresa.plan ? `${empresa.plan.nombre} desde ${formatearFecha(empresa.plan.desde)}` : 'Sin plan'}>
          <div className="empresa-nexoon__plan">
            <Select
              aria-label="Plan del almacén"
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              opciones={planes.map((p) => ({ valor: p.codigo, etiqueta: p.nombre }))}
            />
            <Button variante="secondary" disabled={!plan || plan === empresa.plan?.codigo} onClick={() => abrir('plan')}>Cambiar plan</Button>
          </div>
          {empresa.historialPlanes.length > 1 && (
            <ul className="empresa-nexoon__historial">
              {empresa.historialPlanes.map((h) => (
                <li key={`${h.codigo}-${h.desde}`}>
                  <strong>{h.nombre}</strong> · {formatearFecha(h.desde)} → {h.hasta ? formatearFecha(h.hasta) : 'hoy'}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card titulo="Administradores" descripcion="Pueden entrar con todos los permisos del almacén">
          {empresa.administradores.length ? (
            <ul className="empresa-nexoon__lista">
              {empresa.administradores.map((a) => (
                <li key={a.id} className="empresa-nexoon__fila">
                  <span className="empresa-nexoon__persona">
                    <strong>{a.nombre}</strong>
                    <small>@{a.usuario} · {a.email}</small>
                    <small>
                      {a.ultimoAcceso ? `Entró ${haceCuanto(a.ultimoAcceso)}` : 'Nunca ha entrado'}
                      {a.temporal && ' · con contraseña temporal'}
                    </small>
                  </span>
                  <Button variante="ghost" tamano="sm" icono="key" onClick={() => abrir('restablecer', { admin: a })}>Restablecer</Button>
                </li>
              ))}
            </ul>
          ) : <EmptyState compacto icono="users" titulo="Sin administradores activos" />}
        </Card>

        <Card titulo="Soporte reciente" descripcion="Las últimas veces que Nexoon entró a este almacén">
          {empresa.soporte.length ? (
            <ul className="empresa-nexoon__lista">
              {empresa.soporte.map((s) => (
                <li key={s.id} className="empresa-nexoon__fila">
                  <span className="empresa-nexoon__persona">
                    <strong>{s.motivo}</strong>
                    <small>{s.usuario ?? '—'} · {formatearFechaHora(s.iniciaEn)}</small>
                  </span>
                  {!s.cerradaEn && new Date(s.venceEn) > new Date()
                    ? <Badge variante="info" punto pulso>Abierta</Badge>
                    : <Badge>Cerrada</Badge>}
                </li>
              ))}
            </ul>
          ) : <EmptyState compacto icono="shield" titulo="Nexoon no ha entrado a este almacén" />}
        </Card>
      </div>

      <EmpresaFormModal
        key={`editar-${dialogo.tipo === 'editar' ? dialogo.apertura : 0}`}
        abierto={dialogo.tipo === 'editar'}
        empresa={empresa}
        onClose={cerrar}
        onGuardado={() => {
          cerrar();
          cargar();
        }}
      />

      <MotivoModal
        key={`motivo-${dialogo.apertura}`}
        abierto={dialogo.tipo === 'suspender' || dialogo.tipo === 'soporte'}
        tipo={dialogo.tipo === 'suspender' ? 'suspender' : 'soporte'}
        empresa={empresa}
        onClose={cerrar}
        onConfirmar={async (datos) => {
          if (dialogo.tipo === 'suspender') {
            await suspenderEmpresa(uuid, datos.motivo);
            toast.exito(`${empresa.nombre} quedó suspendido`);
            cerrar();
            cargar();
          } else {
            // Al entrar, ProtectedRoute lleva al inicio del almacén
            await entrarSoporte({ empresaUuid: uuid, ...datos });
            toast.info(`Estás en ${empresa.nombre} como soporte de Nexoon`);
          }
        }}
      />

      <ConfirmDialog
        abierto={dialogo.tipo === 'reactivar'}
        titulo={`¿Reactivar ${empresa.nombre}?`}
        mensaje="Sus usuarios podrán volver a entrar de inmediato."
        textoConfirmar="Sí, reactivar"
        variante="primary"
        cargando={procesando}
        onConfirm={() => ejecutar(() => reactivarEmpresa(uuid), `${empresa.nombre} está activo de nuevo`)}
        onCancel={cerrar}
      />

      <ConfirmDialog
        abierto={dialogo.tipo === 'plan'}
        titulo="¿Cambiar el plan?"
        mensaje={`Pasará a ${planes.find((p) => p.codigo === plan)?.nombre ?? plan} desde hoy. El plan anterior queda en el historial.`}
        textoConfirmar="Sí, cambiar"
        variante="primary"
        cargando={procesando}
        onConfirm={() => ejecutar(() => cambiarPlan(uuid, plan), 'Plan actualizado')}
        onCancel={cerrar}
      />

      <ConfirmDialog
        abierto={dialogo.tipo === 'restablecer'}
        titulo={`¿Restablecer la contraseña de ${dialogo.admin?.nombre}?`}
        mensaje="Se genera una contraseña temporal que verás una sola vez. Sus sesiones abiertas se cierran y al entrar deberá crear la suya."
        textoConfirmar="Sí, restablecer"
        variante="warning"
        cargando={procesando}
        onConfirm={async () => {
          const datos = await ejecutar(() => restablecerAdmin(uuid, dialogo.admin?.id));
          if (datos) setClave(datos);
        }}
        onCancel={cerrar}
      />

      <ClaveTemporalModal
        abierto={Boolean(clave)}
        datos={clave}
        titulo="Contraseña restablecida"
        onClose={() => setClave(null)}
      />
    </div>
  );
}

export default EmpresaDetallePage;
