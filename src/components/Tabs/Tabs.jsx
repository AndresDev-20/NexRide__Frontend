import { useLayoutEffect, useRef } from 'react';
import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './Tabs.css';

/**
 * Pestañas. Solo pinta la lista; cada página muestra el panel que corresponde.
 *   <Tabs
 *     pestanas={[{ id: 'negocio', etiqueta: 'Negocio', icono: 'home', pendiente: true }]}
 *     activa="negocio"
 *     onCambiar={setPestana}
 *   />
 *   <div role="tabpanel" id="panel-negocio" aria-labelledby="tab-negocio" hidden={activa !== 'negocio'}>…</div>
 * - Flechas izquierda y derecha, Inicio y Fin cambian de pestaña con el teclado.
 * - `pendiente` muestra un punto (cambios sin guardar).
 * - El indicador se desliza con transform (sin recalcular el diseño).
 */
function Tabs({ pestanas, activa, onCambiar, className }) {
  const lista = useRef(null);
  const indicador = useRef(null);

  // Mueve el indicador debajo de la pestaña activa (y la deja visible si hay scroll horizontal)
  useLayoutEffect(() => {
    const boton = lista.current?.querySelector(`[data-tab="${activa}"]`);
    if (!boton || !indicador.current) return;
    indicador.current.style.transform = `translateX(${boton.offsetLeft}px) scaleX(${boton.offsetWidth})`;
    boton.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [activa, pestanas.length]);

  const alPresionar = (evento) => {
    const indice = pestanas.findIndex((p) => p.id === activa);
    const destinos = {
      ArrowRight: (indice + 1) % pestanas.length,
      ArrowLeft: (indice - 1 + pestanas.length) % pestanas.length,
      Home: 0,
      End: pestanas.length - 1
    };
    if (!(evento.key in destinos)) return;
    evento.preventDefault();
    const destino = pestanas[destinos[evento.key]];
    onCambiar(destino.id);
    lista.current.querySelector(`[data-tab="${destino.id}"]`)?.focus();
  };

  return (
    <div className={cx('tabs', className)}>
      <div ref={lista} className="tabs__list" role="tablist" onKeyDown={alPresionar}>
        {pestanas.map((pestana) => {
          const seleccionada = pestana.id === activa;
          return (
            <button
              key={pestana.id}
              type="button"
              role="tab"
              id={`tab-${pestana.id}`}
              data-tab={pestana.id}
              aria-selected={seleccionada}
              aria-controls={`panel-${pestana.id}`}
              tabIndex={seleccionada ? 0 : -1}
              className={cx('tabs__tab', seleccionada && 'tabs__tab--active')}
              onClick={() => onCambiar(pestana.id)}
            >
              {pestana.icono && <Icon nombre={pestana.icono} tamano={18} />}
              <span>{pestana.etiqueta}</span>
              {pestana.pendiente && <span className="tabs__dot" title="Cambios sin guardar" aria-label="(cambios sin guardar)" />}
            </button>
          );
        })}
        <span ref={indicador} className="tabs__indicator" aria-hidden="true" />
      </div>
    </div>
  );
}

export default Tabs;
