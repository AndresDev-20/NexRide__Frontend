import { useState } from 'react';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import Icon from '../../../../components/Icon/Icon';
import Autocomplete from '../../../../components/Autocomplete/Autocomplete';
import ClienteModal from '../ClienteModal/ClienteModal';
import { buscarClientes } from '../../services/clientes.service';
import { usePermiso } from '../../../../hooks/usePermiso';
import { PERMISOS } from '../../../../utils/permisos';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import './ClientePos.css';

/**
 * Cliente de la venta (punto de venta, pedido a caja y cobro de pedidos), en su recuadro con
 * "Nuevo cliente" al lado (con permiso). Sin cliente = "Consumidor final".
 * El botón (o F4, que maneja el padre con `abierto`) abre un buscador; si no existe, se
 * registra rápido con el mismo formulario de clientes (con el documento que se buscó).
 */
function ClientePos({ cliente, abierto, onAbrir, onCerrar, onCambiar }) {
  const puedeCrear = usePermiso(PERMISOS.CLIENTES_CREAR);
  const [texto, setTexto] = useState('');
  const [registro, setRegistro] = useState({ abierto: false, apertura: 0 });

  const escoger = (nuevo) => {
    onCambiar(nuevo);
    setTexto('');
    onCerrar();
  };

  const registrar = () => {
    onCerrar();
    setRegistro((r) => ({ abierto: true, apertura: r.apertura + 1 }));
  };

  return (
    <>
      <div className="cliente-pos">
        <span className="cliente-pos__etiqueta">Cliente</span>
        <div className="cliente-pos__fila">
          <button type="button" className="cliente-pos__escoger" onClick={onAbrir}>
            <Icon nombre={cliente ? 'user' : 'users'} tamano={20} className="cliente-pos__icono" />
            <span className="cliente-pos__texto">
              <span className="cliente-pos__nombre">{cliente ? cliente.nombre : 'Consumidor final'}</span>
              <span className="cliente-pos__detalle">
                {cliente ? `${cliente.tipoDocumento} ${cliente.documento}` : 'Toca para buscar el cliente'}
                {cliente?.saldoPendiente > 0 && <span className="cliente-pos__deuda"> · debe {formatoMoneda(cliente.saldoPendiente)}</span>}
              </span>
            </span>
            <kbd className="cliente-pos__tecla">F4</kbd>
            <Icon nombre="chevron-down" tamano={18} className="cliente-pos__flecha" />
          </button>
          {puedeCrear && <Button variante="secondary" icono="user-plus" onClick={registrar} className="cliente-pos__nuevo">Nuevo cliente</Button>}
        </div>
      </div>

      <Modal
        abierto={abierto}
        onClose={onCerrar}
        titulo="Cliente de la venta"
        descripcion="Busca por nombre, documento o teléfono"
        tamano="sm"
        pie={(
          <>
            {cliente && <Button variante="ghost" onClick={() => escoger(null)}>Usar consumidor final</Button>}
            {puedeCrear && <Button variante="secondary" icono="user-plus" onClick={registrar}>Registrar cliente</Button>}
          </>
        )}
      >
        <Autocomplete
          etiqueta="Buscar cliente"
          placeholder="Nombre, documento o teléfono"
          autoFocus
          valor={texto}
          onCambiarTexto={setTexto}
          buscar={buscarClientes}
          claveOpcion={(c) => c.id}
          renderOpcion={(c) => <>{c.nombre} <small>{c.tipoDocumento} {c.documento}{c.saldoPendiente > 0 ? ` · debe ${formatoMoneda(c.saldoPendiente)}` : ''}</small></>}
          onSeleccionar={escoger}
        />
      </Modal>

      <ClienteModal
        key={registro.apertura}
        abierto={registro.abierto}
        cliente={null}
        documentoInicial={/^[0-9A-Za-z.-]{4,20}$/.test(texto.trim()) ? texto.trim() : ''}
        onClose={() => setRegistro((r) => ({ ...r, abierto: false }))}
        onGuardado={(nuevo) => {
          setRegistro((r) => ({ ...r, abierto: false }));
          escoger({ ...nuevo, saldoPendiente: 0 });
        }}
      />
    </>
  );
}

export default ClientePos;
