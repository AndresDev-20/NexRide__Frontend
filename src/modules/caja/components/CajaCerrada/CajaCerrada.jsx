import { useState } from 'react';
import Button from '../../../../components/Button/Button';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import Input from '../../../../components/Input/Input';
import Icon from '../../../../components/Icon/Icon';
import { abrirCaja } from '../../services/caja.service';
import { useToast } from '../../../../hooks/useToast';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { cx } from '../../../../utils/clases';
import './CajaCerrada.css';

// Lo que dura la animación del cajón antes de mostrar el turno abierto
const DURACION_APERTURA = 900;

/**
 * Caja sin turno abierto: ilustración de la caja registradora, base sugerida y botón para abrir.
 * Al abrir, el cajón se desliza y aparece el monto; luego avisa con `onAbierta`.
 * Solo `puedeCambiarMonto` (caja.gestionar) puede escribir otra base.
 */
function CajaCerrada({ caja, parametros, puedeAbrir, puedeCambiarMonto, onAbierta }) {
  const toast = useToast();
  const [monto, setMonto] = useState(parametros.montoInicial);
  const [observaciones, setObservaciones] = useState('');
  const [estado, setEstado] = useState('cerrada');

  const abrir = async () => {
    setEstado('enviando');
    try {
      const { turno, mensaje } = await abrirCaja({ cajaId: caja.id, montoInicial: puedeCambiarMonto ? monto : undefined, observaciones: observaciones.trim() || undefined });
      setEstado('abriendo');
      toast.exito(mensaje, { titulo: 'Caja abierta' });
      setTimeout(() => onAbierta(turno), DURACION_APERTURA);
    } catch (error) {
      toast.error(error.message);
      setEstado('cerrada');
    }
  };

  const abriendo = estado === 'abriendo';

  return (
    <section className={cx('caja-cerrada', abriendo && 'caja-cerrada--abriendo')} aria-live="polite">
      <div className="caja-cerrada__ilustracion" aria-hidden="true">
        <div className="caja-cerrada__pantalla">{abriendo ? formatoMoneda(monto) : '$ —'}</div>
        <div className="caja-cerrada__cuerpo">
          <span className="caja-cerrada__teclas" />
        </div>
        <div className="caja-cerrada__cajon">
          <span className="caja-cerrada__billete caja-cerrada__billete--1" />
          <span className="caja-cerrada__billete caja-cerrada__billete--2" />
          <span className="caja-cerrada__billete caja-cerrada__billete--3" />
          <span className="caja-cerrada__manija" />
        </div>
      </div>

      <div className="caja-cerrada__contenido">
        <h2 className="caja-cerrada__titulo">{abriendo ? '¡Caja abierta!' : `${caja.nombre} está cerrada`}</h2>
        <p className="caja-cerrada__texto">
          {abriendo
            ? 'Ya puedes vender en efectivo.'
            : parametros.aperturaAutomatica
              ? `Se abre sola a las ${parametros.horaApertura}, o ábrela ahora.`
              : 'Abre el turno para empezar a recibir efectivo.'}
        </p>

        {!abriendo && puedeAbrir && (
          <div className="caja-cerrada__form">
            {puedeCambiarMonto ? (
              <MoneyInput etiqueta="Base de caja" ayuda={`Sugerida: ${formatoMoneda(parametros.montoInicial)}`} tamano="lg" value={monto} onChange={setMonto} />
            ) : (
              <p className="caja-cerrada__base">
                Base de caja <strong className="tabular">{formatoMoneda(parametros.montoInicial)}</strong>
              </p>
            )}
            <Input etiqueta="Observaciones" placeholder="Opcional" value={observaciones} onChange={(e) => setObservaciones(e.target.value)} maxLength={500} />
            <Button tamano="lg" icono="wallet" anchoCompleto cargando={estado === 'enviando'} disabled={puedeCambiarMonto && (monto === null || monto < 0)} onClick={abrir}>
              Abrir caja
            </Button>
          </div>
        )}
        {!puedeAbrir && !abriendo && (
          <p className="caja-cerrada__aviso"><Icon nombre="lock" tamano={16} /> Pídele a quien maneja la caja que la abra.</p>
        )}
      </div>
    </section>
  );
}

export default CajaCerrada;
