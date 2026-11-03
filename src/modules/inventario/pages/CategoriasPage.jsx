import { useEffect, useState } from 'react';
import PageHeader from '../../../components/PageHeader/PageHeader';
import Button from '../../../components/Button/Button';
import Badge from '../../../components/Badge/Badge';
import Icon from '../../../components/Icon/Icon';
import Skeleton from '../../../components/Skeleton/Skeleton';
import EmptyState from '../../../components/EmptyState/EmptyState';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog';
import CategoriaModal from '../components/CategoriaModal/CategoriaModal';
import { listarCategorias, actualizarCategoria, eliminarCategoria } from '../services/catalogos.service';
import { usePermiso } from '../../../hooks/usePermiso';
import { useToast } from '../../../hooks/useToast';
import { PERMISOS } from '../../../utils/permisos';
import { cx } from '../../../utils/clases';
import './CategoriasPage.css';

/**
 * Categorías en árbol (principal → subcategorías) con el total de productos de cada una.
 * Crear, editar, activar o desactivar y eliminar (solo sin productos ni subcategorías).
 */
function CategoriasPage() {
  const toast = useToast();
  const puedeGestionar = usePermiso(PERMISOS.CATEGORIAS_GESTIONAR);
  const [estado, setEstado] = useState({ cargando: true, arbol: [], error: null });
  const [version, setVersion] = useState(0);
  const [abiertas, setAbiertas] = useState(() => new Set());
  const [modal, setModal] = useState({ abierto: false, categoria: null, padreInicial: null, apertura: 0 });
  const [aEliminar, setAEliminar] = useState(null);
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    let vigente = true;
    listarCategorias({ arbol: true })
      .then((arbol) => vigente && setEstado({ cargando: false, arbol, error: null }))
      .catch((error) => vigente && setEstado({ cargando: false, arbol: [], error }));
    return () => {
      vigente = false;
    };
  }, [version]);

  const recargar = () => setVersion((v) => v + 1);
  const alternar = (id) => setAbiertas((actual) => {
    const nuevo = new Set(actual);
    if (nuevo.has(id)) nuevo.delete(id);
    else nuevo.add(id);
    return nuevo;
  });

  const abrirModal = (categoria = null, padreInicial = null) => setModal((m) => ({ abierto: true, categoria, padreInicial, apertura: m.apertura + 1 }));

  const cambiarEstado = async (categoria) => {
    try {
      await actualizarCategoria(categoria.id, { activo: !categoria.activo });
      toast.exito(`${categoria.nombre} ${categoria.activo ? 'desactivada' : 'activada'}`);
      recargar();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const eliminar = async () => {
    setProcesando(true);
    try {
      await eliminarCategoria(aEliminar.id);
      toast.exito(`Categoría ${aEliminar.nombre} eliminada`);
      setAEliminar(null);
      recargar();
    } catch (err) {
      toast.error(err.message);
      setAEliminar(null);
    } finally {
      setProcesando(false);
    }
  };

  const acciones = (categoria, esPrincipal) => puedeGestionar && (
    <span className="categorias-page__acciones">
      {esPrincipal && (
        <Button variante="ghost" tamano="sm" icono="plus" soloIcono title="Agregar subcategoría" aria-label={`Agregar subcategoría a ${categoria.nombre}`} onClick={() => abrirModal(null, categoria.id)} />
      )}
      <Button variante="ghost" tamano="sm" icono="edit" soloIcono title="Editar" aria-label={`Editar ${categoria.nombre}`} onClick={() => abrirModal(categoria)} />
      <Button variante="ghost" tamano="sm" icono={categoria.activo ? 'eye-off' : 'eye'} soloIcono title={categoria.activo ? 'Desactivar' : 'Activar'} aria-label={`${categoria.activo ? 'Desactivar' : 'Activar'} ${categoria.nombre}`} onClick={() => cambiarEstado(categoria)} />
      <Button variante="ghost" tamano="sm" icono="trash" soloIcono title="Eliminar" aria-label={`Eliminar ${categoria.nombre}`} onClick={() => setAEliminar(categoria)} className="categorias-page__eliminar" />
    </span>
  );

  const { cargando, arbol, error } = estado;

  return (
    <div className="categorias-page">
      <PageHeader
        titulo="Categorías"
        descripcion="Organiza los productos en categorías y subcategorías"
        acciones={puedeGestionar && <Button icono="plus" onClick={() => abrirModal()}>Nueva categoría</Button>}
      />

      {error ? (
        <EmptyState variante="error" descripcion={error.message} onReintentar={recargar} />
      ) : cargando ? (
        <div className="categorias-page__lista">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} forma="rectangulo" alto="3.5rem" />)}</div>
      ) : arbol.length === 0 ? (
        <EmptyState icono="folder" titulo="Aún no hay categorías" descripcion="Crea la primera para organizar tus productos" />
      ) : (
        <ul className="categorias-page__lista">
          {arbol.map((principal, indice) => {
            const abierta = abiertas.has(principal.id);
            return (
              <li key={principal.id} className={cx('categorias-page__grupo', 'cascade-item', !principal.activo && 'categorias-page__grupo--inactiva')} style={{ '--stagger-index': indice }}>
                <div className="categorias-page__fila">
                  <button
                    type="button"
                    className="categorias-page__toggle"
                    onClick={() => alternar(principal.id)}
                    aria-expanded={abierta}
                    disabled={!principal.subcategorias.length}
                  >
                    <Icon nombre="chevron-right" tamano={18} className={cx('categorias-page__flecha', abierta && 'categorias-page__flecha--abierta')} />
                    <Icon nombre="folder" tamano={20} className="categorias-page__icono" />
                    <span className="categorias-page__nombre">{principal.nombre}</span>
                    {principal.subcategorias.length > 0 && <small>{principal.subcategorias.length} sub</small>}
                  </button>
                  <Badge variante={principal.totalProductos ? 'primary' : 'neutral'}>{principal.totalProductos} productos</Badge>
                  {!principal.activo && <Badge variante="neutral">Inactiva</Badge>}
                  {acciones(principal, true)}
                </div>

                {abierta && (
                  <ul className="categorias-page__subs">
                    {principal.subcategorias.map((sub) => (
                      <li key={sub.id} className={cx('categorias-page__fila', 'categorias-page__fila--sub', !sub.activo && 'categorias-page__grupo--inactiva')}>
                        <span className="categorias-page__nombre">{sub.nombre}</span>
                        <Badge variante={sub.totalProductos ? 'primary' : 'neutral'}>{sub.totalProductos}</Badge>
                        {!sub.activo && <Badge variante="neutral">Inactiva</Badge>}
                        {acciones(sub, false)}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <CategoriaModal
        key={modal.apertura}
        abierto={modal.abierto}
        categoria={modal.categoria}
        padreInicial={modal.padreInicial}
        principales={arbol}
        onClose={() => setModal((m) => ({ ...m, abierto: false }))}
        onGuardada={(categoria) => {
          setModal((m) => ({ ...m, abierto: false }));
          if (categoria.padreId) setAbiertas((a) => new Set(a).add(categoria.padreId));
          recargar();
        }}
      />

      <ConfirmDialog
        abierto={Boolean(aEliminar)}
        titulo={`¿Eliminar ${aEliminar?.nombre}?`}
        mensaje="Solo se puede eliminar si no tiene productos ni subcategorías. Si tiene, desactívala."
        textoConfirmar="Sí, eliminar"
        cargando={procesando}
        onConfirm={eliminar}
        onCancel={() => setAEliminar(null)}
      />
    </div>
  );
}

export default CategoriasPage;
