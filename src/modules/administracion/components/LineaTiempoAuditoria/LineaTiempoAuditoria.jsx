import Avatar from '../../../../components/Avatar/Avatar';
import Badge from '../../../../components/Badge/Badge';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import Icon from '../../../../components/Icon/Icon';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { formatearHora } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import { agruparPorDia, iconoDe } from '../../utils/auditoria';
import './LineaTiempoAuditoria.css';

const MAX_CAMPOS = 4;

/**
 * Línea de tiempo de la auditoría, agrupada por día ("Hoy", "Ayer", "2 de diciembre…").
 * Cada acción lleva su ícono de color según el tipo (verde crear, azul editar, rojo anular o
 * eliminar, ámbar caja y stock, morado seguridad), quién la hizo, la frase, la hora, el módulo,
 * los campos que cambió y la marca "Delicada". Al tocarla se abre el detalle.
 */
function LineaTiempoAuditoria({ registros, cargando, error, onReintentar, onAbrir, seleccionado, vacio }) {
  if (cargando) {
    return (
      <div className="linea-auditoria linea-auditoria--cargando" aria-busy="true" aria-label="Cargando auditoría">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="linea-auditoria__esqueleto">
            <Skeleton forma="circulo" ancho="2.5rem" alto="2.5rem" />
            <div className="linea-auditoria__esqueleto-texto">
              <Skeleton ancho="70%" />
              <Skeleton ancho="40%" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (error) return <EmptyState variante="error" descripcion={error.message} onReintentar={onReintentar} />;
  if (!registros.length) return <EmptyState icono={vacio.icono} titulo={vacio.titulo} descripcion={vacio.descripcion} />;

  // Posición de cada fila en la lista, para que aparezcan en cascada
  const orden = new Map(registros.map((r, i) => [r.id, i]));
  return (
    <div className="linea-auditoria">
      {agruparPorDia(registros).map((grupo) => (
        <section key={grupo.dia} className="linea-auditoria__dia" aria-label={grupo.titulo}>
          <h3 className="linea-auditoria__dia-titulo">
            <span>{grupo.titulo}</span>
            <small>{grupo.registros.length} {grupo.registros.length === 1 ? 'acción' : 'acciones'}</small>
          </h3>
          <ol className="linea-auditoria__lista">
            {grupo.registros.map((r) => {
              const campos = r.camposCambiados ?? [];
              return (
                <li key={r.id} className="linea-auditoria__item" style={{ '--i': Math.min(orden.get(r.id), 14) }}>
                  <button
                    type="button"
                    className={cx(
                      'linea-auditoria__boton',
                      `linea-auditoria__boton--${r.tipo}`,
                      r.delicada && 'linea-auditoria__boton--delicada',
                      seleccionado === r.id && 'linea-auditoria__boton--activo'
                    )}
                    onClick={() => onAbrir(r)}
                    aria-label={`${r.actor} ${r.frase}. Ver detalle`}
                  >
                    <span className="linea-auditoria__icono" aria-hidden="true">
                      <Icon nombre={iconoDe(r)} tamano={18} />
                    </span>

                    <span className="linea-auditoria__contenido">
                      <span className="linea-auditoria__frase">
                        {r.usuario
                          ? <Avatar nombre={r.usuario.nombre} tamano="sm" className="linea-auditoria__avatar" />
                          : <span className="linea-auditoria__sistema" aria-hidden="true"><Icon nombre={r.accion === 'login_fallido' ? 'alert-triangle' : 'server'} tamano={14} /></span>}
                        <span>
                          <strong>{r.actor}</strong> {r.frase}
                        </span>
                      </span>

                      {(r.motivo || campos.length > 0) && (
                        <span className="linea-auditoria__extra">
                          {r.motivo && <span className="linea-auditoria__motivo">“{r.motivo}”</span>}
                          {campos.length > 0 && (
                            <span className="linea-auditoria__campos">
                              {campos.slice(0, MAX_CAMPOS).map((c) => <span key={c} className="linea-auditoria__campo">{c}</span>)}
                              {campos.length > MAX_CAMPOS && <span className="linea-auditoria__campo">+{campos.length - MAX_CAMPOS}</span>}
                            </span>
                          )}
                        </span>
                      )}

                      <span className="linea-auditoria__meta">
                        <span className="tabular"><Icon nombre="clock" tamano={12} /> {formatearHora(r.fecha)}</span>
                        <span>{r.moduloEtiqueta}</span>
                        {r.usuario?.rol && <span className="linea-auditoria__ocultable">{r.usuario.rol}</span>}
                        {r.dispositivo && <span className="linea-auditoria__ocultable">{r.dispositivo}</span>}
                      </span>
                    </span>

                    <span className="linea-auditoria__lado">
                      {r.delicada && <Badge variante="danger" punto pulso={r.accion === 'login_fallido'}>Delicada</Badge>}
                      {r.monto !== null && r.monto !== undefined && <strong className="linea-auditoria__monto tabular">{formatoMoneda(r.monto)}</strong>}
                      <Icon nombre="chevron-right" tamano={16} className="linea-auditoria__flecha" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

export default LineaTiempoAuditoria;
