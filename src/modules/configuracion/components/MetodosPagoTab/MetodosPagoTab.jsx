import { useEffect, useState } from 'react';
import Button from '../../../../components/Button/Button';
import Badge from '../../../../components/Badge/Badge';
import Switch from '../../../../components/Switch/Switch';
import Icon from '../../../../components/Icon/Icon';
import Skeleton from '../../../../components/Skeleton/Skeleton';
import EmptyState from '../../../../components/EmptyState/EmptyState';
import MetodoPagoModal from '../MetodoPagoModal/MetodoPagoModal';
import { listarMetodosPago, actualizarMetodoPago, cambiarEstadoMetodoPago } from '../../services/metodosPago.service';
import { useToast } from '../../../../hooks/useToast';
import { cx } from '../../../../utils/clases';
import './MetodosPagoTab.css';

/**
 * Pestaña Métodos de pago: activar o desactivar (al instante), cambiar el orden en que
 * aparecen en el punto de venta, y crear o editar. Efectivo no se puede desactivar.
 */
function MetodosPagoTab({ soloLectura }) {
  const toast = useToast();
  const [estado, setEstado] = useState({ cargando: true, metodos: [], error: null });
  const [procesando, setProcesando] = useState(null);
  const [modal, setModal] = useState({ abierto: false, metodo: null, apertura: 0 });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    listarMetodosPago()
      .then((metodos) => vigente && setEstado({ cargando: false, metodos, error: null }))
      .catch((error) => vigente && setEstado({ cargando: false, metodos: [], error }));
    return () => {
      vigente = false;
    };
  }, [intento]);

  const { cargando, metodos, error } = estado;

  const reemplazar = (actualizados) => {
    setEstado((actual) => ({
      ...actual,
      metodos: actual.metodos
        .map((m) => actualizados.find((a) => a.id === m.id) ?? m)
        .sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre))
    }));
  };

  const cambiarEstado = async (metodo, activo) => {
    setProcesando(metodo.id);
    try {
      reemplazar([await cambiarEstadoMetodoPago(metodo.id, activo)]);
      toast.exito(`${metodo.nombre} ${activo ? 'activado' : 'desactivado'}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(null);
    }
  };

  // Intercambia la posición con el vecino de arriba (-1) o de abajo (+1)
  const mover = async (indice, direccion) => {
    const actual = metodos[indice];
    const vecino = metodos[indice + direccion];
    if (!vecino) return;
    setProcesando(actual.id);
    try {
      const [a, b] = await Promise.all([
        actualizarMetodoPago(actual.id, { orden: indice + direccion + 1 }),
        actualizarMetodoPago(vecino.id, { orden: indice + 1 })
      ]);
      reemplazar([a, b]);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(null);
    }
  };

  const abrirModal = (metodo = null) => setModal({ abierto: true, metodo, apertura: Date.now() });
  const cerrarModal = () => setModal((m) => ({ ...m, abierto: false }));

  if (error) {
    return <EmptyState variante="error" descripcion={error.message} onReintentar={() => { setEstado((e) => ({ ...e, cargando: true, error: null })); setIntento((n) => n + 1); }} />;
  }

  return (
    <div className="metodos-pago-tab">
      <div className="metodos-pago-tab__header">
        <p className="metodos-pago-tab__intro">
          Así aparecen en el punto de venta. Solo el <strong>efectivo</strong> cuenta en el dinero de la caja.
        </p>
        {!soloLectura && <Button icono="plus" onClick={() => abrirModal()}>Agregar método</Button>}
      </div>

      <ul className="metodos-pago-tab__list">
        {cargando
          ? Array.from({ length: 5 }, (_, i) => <li key={i}><Skeleton forma="rectangulo" alto="4rem" /></li>)
          : metodos.map((metodo, indice) => (
            <li
              key={metodo.id}
              className={cx('metodos-pago-tab__item', 'cascade-item', !metodo.activo && 'metodos-pago-tab__item--inactive')}
              style={{ '--stagger-index': indice }}
            >
              {!soloLectura && (
                <span className="metodos-pago-tab__order">
                  <Button variante="ghost" tamano="sm" icono="arrow-up" soloIcono aria-label={`Subir ${metodo.nombre}`} disabled={indice === 0 || procesando !== null} onClick={() => mover(indice, -1)} />
                  <Button variante="ghost" tamano="sm" icono="arrow-down" soloIcono aria-label={`Bajar ${metodo.nombre}`} disabled={indice === metodos.length - 1 || procesando !== null} onClick={() => mover(indice, 1)} />
                </span>
              )}

              <span className="metodos-pago-tab__info">
                <span className="metodos-pago-tab__name">
                  {metodo.nombre}
                  {metodo.esSistema && <Icon nombre="lock" tamano={14} titulo="No se puede desactivar" />}
                </span>
                <span className="metodos-pago-tab__badges">
                  {metodo.afectaCaja && <Badge variante="success" icono="wallet">Cuenta en caja</Badge>}
                  {metodo.requiereReferencia && <Badge variante="info">Pide referencia</Badge>}
                </span>
              </span>

              <span className="metodos-pago-tab__actions">
                <Switch
                  checked={metodo.activo}
                  disabled={soloLectura || metodo.esSistema || procesando === metodo.id}
                  onChange={(e) => cambiarEstado(metodo, e.target.checked)}
                  aria-label={`${metodo.activo ? 'Desactivar' : 'Activar'} ${metodo.nombre}`}
                />
                {!soloLectura && (
                  <Button variante="ghost" tamano="sm" icono="edit" soloIcono aria-label={`Editar ${metodo.nombre}`} onClick={() => abrirModal(metodo)} />
                )}
              </span>
            </li>
          ))}
      </ul>

      <MetodoPagoModal
        key={modal.apertura}
        abierto={modal.abierto}
        metodo={modal.metodo}
        onClose={cerrarModal}
        onGuardado={(guardado) => {
          cerrarModal();
          if (metodos.some((m) => m.id === guardado.id)) reemplazar([guardado]);
          else setEstado((actual) => ({ ...actual, metodos: [...actual.metodos, guardado] }));
        }}
      />
    </div>
  );
}

export default MetodosPagoTab;
