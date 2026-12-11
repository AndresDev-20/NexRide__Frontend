import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../../components/Icon/Icon';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import { useFocusTrap } from '../../../../hooks/useFocusTrap';
import { useBloquearScroll } from '../../../../hooks/useBloquearScroll';
import { useMediaQuery, BREAKPOINTS } from '../../../../hooks/useMediaQuery';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { haceCuanto } from '../../../../utils/fechas';
import { cx } from '../../../../utils/clases';
import { iconoDe, NIVELES } from '../../utils/estilos';
import './BandejaAlertas.css';

const FILTROS = [
  { id: 'todas', etiqueta: 'Todas' },
  { id: 'critica', etiqueta: NIVELES.critica.plural },
  { id: 'advertencia', etiqueta: NIVELES.advertencia.plural },
  { id: 'info', etiqueta: NIVELES.info.plural }
];

/**
 * Bandeja de alertas: en celular sube desde abajo como una hoja; desde tablet es una ventana que
 * baja de la campana. Filtros por nivel, cada alerta lleva a su pantalla y se puede marcar leída.
 * Va en un portal porque la barra superior tiene `backdrop-filter`, que recortaría una ventana fija.
 */
function BandejaAlertas({
  abierta, onCerrar, alertas, totales, generadoEn, cargando, error, leidas, noLeidas,
  sonido, marcarLeida, marcarTodas, alternarSonido, recargar
}) {
  const navigate = useNavigate();
  const esTablet = useMediaQuery(BREAKPOINTS.tablet);
  const panel = useRef(null);
  const [filtro, setFiltro] = useState('todas');

  // Se queda montada mientras corre la animación de salida
  const [montada, setMontada] = useState(abierta);
  const [antes, setAntes] = useState(abierta);
  if (abierta !== antes) {
    setAntes(abierta);
    if (abierta) setMontada(true);
  }

  useFocusTrap(panel, abierta && montada);
  useBloquearScroll(abierta && !esTablet);

  useEffect(() => {
    if (!abierta) return undefined;
    const alPresionar = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [abierta, onCerrar]);

  if (!montada) return null;

  const contar = (nivel) => (nivel === 'todas' ? alertas.length : alertas.filter((a) => a.nivel === nivel).length);
  const visibles = filtro === 'todas' ? alertas : alertas.filter((a) => a.nivel === filtro);

  const abrir = (alerta) => {
    marcarLeida(alerta.id);
    onCerrar();
    navigate(alerta.enlace);
  };

  const terminarSalida = (e) => {
    if (!abierta && e.target === e.currentTarget) setMontada(false);
  };

  let contenido;
  if (cargando && !alertas.length) {
    contenido = (
      <ul className="bandeja-alertas__lista" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <li key={i} className="bandeja-alertas__cargando">
            <Skeleton forma="rectangulo" ancho="2.5rem" alto="2.5rem" />
            <Skeleton lineas={2} />
          </li>
        ))}
      </ul>
    );
  } else if (error && !alertas.length) {
    contenido = (
      <div className="bandeja-alertas__vacio">
        <span className="bandeja-alertas__vacio-icono bandeja-alertas__vacio-icono--error"><Icon nombre="alert-circle" tamano={30} /></span>
        <p className="bandeja-alertas__vacio-titulo">No se pudieron cargar las alertas</p>
        <p>{error}</p>
        <button type="button" className="bandeja-alertas__reintentar" onClick={recargar}>Reintentar</button>
      </div>
    );
  } else if (!visibles.length) {
    contenido = (
      <div className="bandeja-alertas__vacio">
        <span className="bandeja-alertas__vacio-icono">
          <svg viewBox="0 0 52 52" width="44" height="44" aria-hidden="true">
            <circle className="bandeja-alertas__check-circulo" cx="26" cy="26" r="23" fill="none" />
            <path className="bandeja-alertas__check-trazo" fill="none" d="M15 27l7 7 15-16" />
          </svg>
        </span>
        <p className="bandeja-alertas__vacio-titulo">{filtro === 'todas' ? 'Todo en orden' : `Sin ${NIVELES[filtro].plural.toLowerCase()}`}</p>
        <p>{filtro === 'todas' ? 'No hay nada pendiente por ahora. Te avisamos si algo cambia.' : 'Nada de este tipo por ahora.'}</p>
      </div>
    );
  } else {
    contenido = (
      <ul className="bandeja-alertas__lista">
        {visibles.map((alerta, i) => {
          const leida = leidas.has(alerta.id);
          return (
            <li
              key={alerta.id}
              className={cx('bandeja-alertas__item', `bandeja-alertas__item--${alerta.nivel}`, leida && 'bandeja-alertas__item--leida')}
              style={{ '--stagger-index': Math.min(i, 12) }}
            >
              <button type="button" className="bandeja-alertas__abrir" onClick={() => abrir(alerta)}>
                <span className="bandeja-alertas__icono"><Icon nombre={iconoDe(alerta)} tamano={18} /></span>
                <span className="bandeja-alertas__texto">
                  <span className="bandeja-alertas__titulo">
                    {alerta.titulo}
                    {!leida && <span className="bandeja-alertas__punto" aria-label="sin leer" />}
                  </span>
                  <span className="bandeja-alertas__mensaje">{alerta.mensaje}</span>
                  {alerta.monto != null && <span className="bandeja-alertas__monto tabular">{formatoMoneda(alerta.monto)}</span>}
                </span>
                <Icon nombre="chevron-right" tamano={16} className="bandeja-alertas__flecha" />
              </button>
              {!leida && (
                <button type="button" className="bandeja-alertas__leer" onClick={() => marcarLeida(alerta.id)} aria-label={`Marcar como leída: ${alerta.titulo}`} title="Marcar como leída">
                  <Icon nombre="check" tamano={15} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  return createPortal(
    <div className={cx('bandeja-alertas', !abierta && 'bandeja-alertas--saliendo')}>
      <div className="bandeja-alertas__fondo" onClick={onCerrar} aria-hidden="true" />
      <section
        ref={panel}
        className="bandeja-alertas__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Alertas"
        tabIndex={-1}
        onAnimationEnd={terminarSalida}
      >
        <header className="bandeja-alertas__cabecera">
          <div className="bandeja-alertas__encabezado">
            <span className="bandeja-alertas__logo"><Icon nombre="bell" tamano={18} /></span>
            <div>
              <h2 className="bandeja-alertas__nombre">Alertas</h2>
              <p className="bandeja-alertas__resumen">
                {noLeidas ? `${noLeidas} sin leer` : 'Estás al día'}
                {totales?.agotados ? ` · ${totales.agotados} agotados` : ''}
              </p>
            </div>
          </div>
          <div className="bandeja-alertas__acciones">
            <button
              type="button"
              className={cx('bandeja-alertas__boton', !sonido && 'bandeja-alertas__boton--apagado')}
              onClick={alternarSonido}
              aria-pressed={sonido}
              title={sonido ? 'Silenciar las alertas' : 'Activar el sonido'}
              aria-label={sonido ? 'Silenciar las alertas' : 'Activar el sonido'}
            >
              <Icon nombre={sonido ? 'bell' : 'bell-off'} tamano={17} />
            </button>
            <button type="button" className="bandeja-alertas__boton" onClick={onCerrar} aria-label="Cerrar alertas" title="Cerrar">
              <Icon nombre="close" tamano={18} />
            </button>
          </div>
        </header>

        <div className="bandeja-alertas__filtros" role="tablist" aria-label="Filtrar por nivel">
          {FILTROS.map((f) => {
            const n = contar(f.id);
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filtro === f.id}
                className={cx('bandeja-alertas__filtro', `bandeja-alertas__filtro--${f.id}`, filtro === f.id && 'bandeja-alertas__filtro--activo')}
                onClick={() => setFiltro(f.id)}
              >
                {f.etiqueta}
                {n > 0 && <span className="bandeja-alertas__filtro-numero tabular">{n}</span>}
              </button>
            );
          })}
        </div>

        <div className="bandeja-alertas__cuerpo">{contenido}</div>

        <footer className="bandeja-alertas__pie">
          <small>{generadoEn ? `Actualizado ${haceCuanto(generadoEn)}` : ' '}</small>
          {noLeidas > 0 && (
            <button type="button" className="bandeja-alertas__todas" onClick={marcarTodas}>
              <Icon nombre="check-circle" tamano={15} /> Marcar todas como leídas
            </button>
          )}
        </footer>
      </section>
    </div>,
    document.body
  );
}

export default BandejaAlertas;
