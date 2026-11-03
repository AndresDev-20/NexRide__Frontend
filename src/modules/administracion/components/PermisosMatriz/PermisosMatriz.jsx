import { useState } from 'react';
import Checkbox from '../../../../components/Checkbox/Checkbox';
import SearchBar from '../../../../components/SearchBar/SearchBar';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import { cx } from '../../../../utils/clases';
import './PermisosMatriz.css';

/**
 * Matriz de permisos agrupada por módulo.
 * - Cada módulo tiene "marcar todo" (queda a medias si solo hay algunos marcados).
 * - El buscador filtra por descripción o código.
 * - `seleccionados` es un Set de ids; `onCambiar(nuevoSet)` avisa cada cambio.
 * - `soloLectura` la muestra sin poder cambiar nada (rol Administrador o sin permiso de editar).
 */
function PermisosMatriz({ grupos, seleccionados, onCambiar, soloLectura = false }) {
  const [busqueda, setBusqueda] = useState('');
  const texto = busqueda.toLowerCase();

  const visibles = grupos
    .map((grupo) => ({
      ...grupo,
      permisos: texto
        ? grupo.permisos.filter((p) => p.descripcion.toLowerCase().includes(texto) || p.codigo.includes(texto))
        : grupo.permisos
    }))
    .filter((grupo) => grupo.permisos.length > 0);

  const alternarPermiso = (id) => {
    const nuevo = new Set(seleccionados);
    if (nuevo.has(id)) nuevo.delete(id);
    else nuevo.add(id);
    onCambiar(nuevo);
  };

  // Marca o desmarca todo el módulo (solo los permisos visibles con la búsqueda actual)
  const alternarModulo = (permisos, marcar) => {
    const nuevo = new Set(seleccionados);
    permisos.forEach((p) => (marcar ? nuevo.add(p.id) : nuevo.delete(p.id)));
    onCambiar(nuevo);
  };

  return (
    <div className={cx('permisos-matriz', soloLectura && 'permisos-matriz--readonly')}>
      <SearchBar placeholder="Buscar permiso (ej: anular, caja, precios)" onBuscar={setBusqueda} espera={200} />

      {visibles.length === 0 ? (
        <EmptyState compacto icono="search" titulo="Sin resultados" descripcion={`Ningún permiso coincide con "${busqueda}"`} />
      ) : (
        <div className="permisos-matriz__grid">
          {visibles.map((grupo, indice) => {
            const marcados = grupo.permisos.filter((p) => seleccionados.has(p.id)).length;
            const todos = marcados === grupo.permisos.length;

            return (
              <section
                key={grupo.modulo}
                className={cx('permisos-matriz__module', 'cascade-item', marcados > 0 && 'permisos-matriz__module--active')}
                style={{ '--stagger-index': indice }}
              >
                <header className="permisos-matriz__header">
                  <Checkbox
                    etiqueta={grupo.etiqueta}
                    checked={todos}
                    indeterminado={marcados > 0 && !todos}
                    disabled={soloLectura}
                    onChange={() => alternarModulo(grupo.permisos, !todos)}
                    className="permisos-matriz__module-check"
                    aria-label={`Marcar todos los permisos de ${grupo.etiqueta}`}
                  />
                  <span className="permisos-matriz__count tabular">{marcados} de {grupo.permisos.length}</span>
                </header>

                <ul className="permisos-matriz__list">
                  {grupo.permisos.map((permiso) => (
                    <li key={permiso.id}>
                      <Checkbox
                        etiqueta={permiso.descripcion}
                        descripcion={permiso.codigo}
                        checked={seleccionados.has(permiso.id)}
                        disabled={soloLectura}
                        onChange={() => alternarPermiso(permiso.id)}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default PermisosMatriz;
