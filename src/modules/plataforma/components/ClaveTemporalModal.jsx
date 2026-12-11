import { useState } from 'react';
import Modal from '../../../components/Modal/Modal';
import Button from '../../../components/Button/Button';
import Icon from '../../../components/Icon/Icon';
import { useToast } from '../../../hooks/useToast';
import './ClaveTemporalModal.css';

/**
 * Muestra UNA sola vez la contraseña temporal de un administrador (almacén nuevo o
 * contraseña restablecida). No se guarda en ninguna parte: si se cierra sin copiarla,
 * hay que generar otra.
 *   <ClaveTemporalModal abierto datos={{ nombre, usuario, email, passwordTemporal }} titulo="…" onClose={…} />
 */
function ClaveTemporalModal({ abierto, datos, titulo = 'Contraseña temporal', onClose }) {
  const toast = useToast();
  const [copiada, setCopiada] = useState(false);

  const copiar = async () => {
    const texto = `Usuario: ${datos.usuario}\nContraseña temporal: ${datos.passwordTemporal}`;
    try {
      await navigator.clipboard.writeText(texto);
      setCopiada(true);
      toast.exito('Copiado. Pégalo en el mensaje para el cliente');
    } catch {
      toast.error('No se pudo copiar. Selecciónala y cópiala a mano');
    }
  };

  return (
    <Modal
      abierto={abierto}
      onClose={onClose}
      titulo={titulo}
      tamano="sm"
      cerrarAlTocarFondo={false}
      pie={(
        <>
          <Button variante="secondary" icono={copiada ? 'check' : 'clipboard-check'} onClick={copiar}>
            {copiada ? 'Copiada' : 'Copiar'}
          </Button>
          <Button onClick={onClose}>Listo</Button>
        </>
      )}
    >
      {datos && (
        <div className="clave-temporal">
          <p className="clave-temporal__aviso">
            <Icon nombre="alert-triangle" tamano={18} />
            Cópiala ahora: <strong>no se vuelve a mostrar</strong>. Al entrar, el sistema le pedirá crear su propia contraseña.
          </p>
          <dl className="clave-temporal__datos">
            <div>
              <dt>Administrador</dt>
              <dd>{datos.nombre ?? '—'}</dd>
            </div>
            <div>
              <dt>Usuario</dt>
              <dd className="clave-temporal__codigo">{datos.usuario}</dd>
            </div>
            <div>
              <dt>Contraseña temporal</dt>
              <dd className="clave-temporal__codigo clave-temporal__codigo--clave">{datos.passwordTemporal}</dd>
            </div>
          </dl>
        </div>
      )}
    </Modal>
  );
}

export default ClaveTemporalModal;
