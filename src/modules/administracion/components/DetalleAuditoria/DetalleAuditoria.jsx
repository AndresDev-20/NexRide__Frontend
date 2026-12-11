import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import Avatar from '../../../../components/Avatar/Avatar';
import Badge from '../../../../components/Badge/Badge';
import Button from '../../../../components/Button/Button';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import Icon from '../../../../components/Icon/Icon';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import { useBloquearScroll } from '../../../../hooks/useBloquearScroll';
import { useFocusTrap } from '../../../../hooks/useFocusTrap';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearFechaLarga, formatearHora } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import { obtenerRegistroAuditoria } from '../../services/auditoria.service';
import { iconoDe, rutaRegistro, textoValor, TIPOS } from '../../utils/auditoria';
import './DetalleAuditoria.css';

/**
 * Panel lateral con el detalle de una acción de la auditoría (en móvil sube desde abajo).
 * Muestra quién, cuándo, desde dónde (IP y dispositivo), el registro tocado con su enlace,
 * el motivo, y campo por campo lo que había antes (tachado en rojo) y lo que quedó (verde).
 * Al final, los datos técnicos en JSON (plegados).
 *   <DetalleAuditoria registro={fila} onClose={cerrar} onVerHistorial={(entidad, id) => …} />
 */
function DetalleAuditoria({ registro, onClose, onVerHistorial }) {
  const abierto = Boolean(registro);
  const idTitulo = useId();
  const panel = useRef(null);
  const [estado, setEstado] = useState({ id: null, detalle: null, error: null });
  const [intento, setIntento] = useState(0);

  // Sigue montado mientras corre la animación de salida (con el último registro abierto)
  const [mostrado, setMostrado] = useState(registro);
  if (registro && registro !== mostrado) setMostrado(registro);
  const cerrando = !abierto && Boolean(mostrado);

  useBloquearScroll(Boolean(mostrado));
  useFocusTrap(panel, abierto);

  useEffect(() => {
    if (!abierto) return undefined;
    const alPresionar = (evento) => {
      if (evento.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [abierto, onClose]);

  const id = registro?.id;
  useEffect(() => {
    if (!id) return undefined;
    let vigente = true;
    obtenerRegistroAuditoria(id)
      .then((detalle) => vigente && setEstado({ id, detalle, error: null }))
      .catch((error) => vigente && setEstado({ id, detalle: null, error }));
    return () => {
      vigente = false;
    };
  }, [id, intento]);

  if (!mostrado) return null;

  const r = mostrado;
  const detalle = estado.id === r.id ? estado.detalle : null;
  const error = estado.id === r.id ? estado.error : null;
  const enlace = rutaRegistro(r);

  const alTerminarAnimacion = (evento) => {
    if (evento.target === evento.currentTarget && cerrando) setMostrado(null);
  };

  return createPortal(
    <div className={cx('detalle-auditoria', cerrando && 'detalle-auditoria--cerrando')} onAnimationEnd={alTerminarAnimacion}>
      <div className="detalle-auditoria__fondo" onClick={onClose} aria-hidden="true" />
      <aside
        ref={panel}
        className={cx('detalle-auditoria__panel', `detalle-auditoria__panel--${r.tipo}`)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        tabIndex={-1}
      >
        <header className="detalle-auditoria__encabezado">
          <span className="detalle-auditoria__icono" aria-hidden="true"><Icon nombre={iconoDe(r)} tamano={22} /></span>
          <div className="detalle-auditoria__titulos">
            <span className="detalle-auditoria__tipo">{TIPOS[r.tipo]?.etiqueta ?? 'Acción'} · {r.moduloEtiqueta}</span>
            <h2 id={idTitulo} className="detalle-auditoria__titulo">{r.accionEtiqueta}</h2>
          </div>
          <Button variante="ghost" tamano="sm" icono="close" soloIcono aria-label="Cerrar" onClick={onClose} />
        </header>

        <div className="detalle-auditoria__cuerpo">
          <p className="detalle-auditoria__frase">
            <strong>{r.actor}</strong> {r.frase}
            {r.delicada && <Badge variante="danger" punto className="detalle-auditoria__delicada">Delicada</Badge>}
          </p>

          <dl className="detalle-auditoria__datos">
            <div className="detalle-auditoria__dato">
              <dt><Icon nombre="user" tamano={14} /> Quién</dt>
              <dd>
                {r.usuario ? (
                  <span className="detalle-auditoria__usuario">
                    <Avatar nombre={r.usuario.nombre} tamano="sm" />
                    <span>
                      <strong>{r.usuario.nombre}</strong>
                      <small>{[r.usuario.rol, r.usuario.usuario && `@${r.usuario.usuario}`].filter(Boolean).join(' · ')}</small>
                    </span>
                  </span>
                ) : <span>{r.sistema ? 'El sistema (tarea automática)' : `Alguien escribió ${r.actor}`}</span>}
              </dd>
            </div>
            <div className="detalle-auditoria__dato">
              <dt><Icon nombre="clock" tamano={14} /> Cuándo</dt>
              <dd><strong>{formatearFechaLarga(r.fecha)}</strong><small>{formatearHora(r.fecha)}</small></dd>
            </div>
            <div className="detalle-auditoria__dato">
              <dt><Icon nombre="server" tamano={14} /> Desde dónde</dt>
              <dd><strong>{r.ip ?? 'Sin IP'}</strong><small>{r.dispositivo ?? 'Dispositivo desconocido'}</small></dd>
            </div>
            {(r.referencia || r.entidadId) && (
              <div className="detalle-auditoria__dato">
                <dt><Icon nombre="file" tamano={14} /> Registro</dt>
                <dd>
                  <strong>{r.entidadEtiqueta}{r.referencia ? `: ${r.referencia}` : ''}</strong>
                  <span className="detalle-auditoria__enlaces">
                    {enlace && <Link to={enlace} className="detalle-auditoria__enlace">Abrir <Icon nombre="chevron-right" tamano={12} /></Link>}
                    {r.entidadId && onVerHistorial && (
                      <button type="button" className="detalle-auditoria__enlace" onClick={() => onVerHistorial(r)}>
                        Todo su historial <Icon nombre="history" tamano={12} />
                      </button>
                    )}
                  </span>
                </dd>
              </div>
            )}
          </dl>

          {r.motivo && (
            <blockquote className="detalle-auditoria__motivo">
              <span>Motivo</span>
              “{r.motivo}”
            </blockquote>
          )}
          {r.monto !== null && r.monto !== undefined && (
            <p className="detalle-auditoria__monto"><span>Valor</span><strong className="tabular">{formatoMoneda(r.monto)}</strong></p>
          )}

          {error && <EmptyState variante="error" compacto descripcion={error.message} onReintentar={() => setIntento((n) => n + 1)} />}
          {!detalle && !error && (
            <div className="detalle-auditoria__cargando" aria-busy="true">
              <Skeleton ancho="40%" />
              <Skeleton forma="rectangulo" alto="4rem" />
              <Skeleton forma="rectangulo" alto="4rem" />
            </div>
          )}
          {detalle && <Cambios detalle={detalle} accion={r.accion} />}
        </div>
      </aside>
    </div>,
    document.body
  );
}

// Lo que cambió (antes → después), o los datos con los que se creó o se borró
function Cambios({ detalle, accion }) {
  const { cambios, camposCreados, camposEliminados, datosAnteriores, datosNuevos } = detalle;
  const hayJson = datosAnteriores || datosNuevos;

  return (
    <>
      {cambios.length > 0 && (
        <section className="detalle-auditoria__seccion">
          <h3 className="detalle-auditoria__subtitulo">Qué cambió <small>{cambios.length} {cambios.length === 1 ? 'campo' : 'campos'}</small></h3>
          <ul className="detalle-auditoria__cambios">
            {cambios.map((c, i) => (
              <li key={c.campo} className="detalle-auditoria__cambio" style={{ '--i': i }}>
                <span className="detalle-auditoria__campo">{c.etiqueta}</span>
                <span className="detalle-auditoria__valores">
                  <del className="detalle-auditoria__antes">{textoValor(c.campo, c.antes)}</del>
                  <Icon nombre="chevron-right" tamano={16} className="detalle-auditoria__flecha" />
                  <ins className="detalle-auditoria__despues">{textoValor(c.campo, c.despues)}</ins>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {[[accion === 'crear' ? 'Datos con los que se creó' : 'Datos registrados', camposCreados, 'despues'], ['Datos que tenía', camposEliminados, 'antes']]
        .filter(([, campos]) => campos.length > 0)
        .map(([titulo, campos, lado]) => (
          <section key={titulo} className="detalle-auditoria__seccion">
            <h3 className="detalle-auditoria__subtitulo">{titulo}</h3>
            <dl className="detalle-auditoria__lista">
              {campos.map((c) => (
                <div key={c.campo} className={cx('detalle-auditoria__fila', `detalle-auditoria__fila--${lado}`)}>
                  <dt>{c.etiqueta}</dt>
                  <dd>{textoValor(c.campo, c.valor)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}

      {!cambios.length && !camposCreados.length && !camposEliminados.length && (
        <p className="detalle-auditoria__nada">Esta acción no guardó datos para comparar.</p>
      )}

      {hayJson && (
        <details className="detalle-auditoria__tecnico">
          <summary>Ver datos técnicos (JSON)</summary>
          {datosAnteriores && <><span>Antes</span><pre>{JSON.stringify(datosAnteriores, null, 2)}</pre></>}
          {datosNuevos && <><span>Después</span><pre>{JSON.stringify(datosNuevos, null, 2)}</pre></>}
        </details>
      )}
    </>
  );
}

export default DetalleAuditoria;
