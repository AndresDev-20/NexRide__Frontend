import Modal from '../Modal/Modal';
import Button from '../Button/Button';
import Icon from '../Icon/Icon';
import { cx } from '../../utils/clases';
import './ConfirmDialog.css';

/**
 * Confirmación para acciones peligrosas (anular, eliminar, cerrar caja).
 *   <ConfirmDialog
 *     abierto={confirmar} titulo="¿Anular la venta?" mensaje="El stock vuelve al inventario."
 *     textoConfirmar="Sí, anular" cargando={anulando}
 *     onConfirm={anular} onCancel={() => setConfirmar(false)}
 *   />
 * Variantes: danger (por defecto), warning, primary.
 */
const ICONO_POR_VARIANTE = {
  danger: 'alert-triangle',
  warning: 'alert-circle',
  primary: 'info'
};

function ConfirmDialog({
  abierto,
  titulo = '¿Estás seguro?',
  mensaje,
  children,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  variante = 'danger',
  cargando = false,
  onConfirm,
  onCancel
}) {
  return (
    <Modal
      abierto={abierto}
      onClose={cargando ? undefined : onCancel}
      tamano="sm"
      ocultarCerrar
      cerrarAlTocarFondo={!cargando}
      pie={(
        <>
          {/* El foco empieza en Cancelar: un Enter por error no debe confirmar algo peligroso */}
          <Button variante="secondary" onClick={onCancel} disabled={cargando} data-autofocus>{textoCancelar}</Button>
          <Button variante={variante === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} cargando={cargando}>
            {textoConfirmar}
          </Button>
        </>
      )}
    >
      <div className={cx('confirm-dialog', `confirm-dialog--${variante}`)}>
        <span className="confirm-dialog__icon">
          <Icon nombre={ICONO_POR_VARIANTE[variante]} tamano={26} />
        </span>
        <h2 className="confirm-dialog__title">{titulo}</h2>
        {mensaje && <p className="confirm-dialog__message">{mensaje}</p>}
        {children}
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
