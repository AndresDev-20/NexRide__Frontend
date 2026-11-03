import { useState } from 'react';
import Modal from '../../../../components/Modal/Modal';
import Button from '../../../../components/Button/Button';
import MoneyInput from '../../../../components/MoneyInput/MoneyInput';
import Textarea from '../../../../components/Textarea/Textarea';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import ContadorDinero from '../../../../components/ContadorDinero/ContadorDinero';
import DiferenciaCaja from '../DiferenciaCaja/DiferenciaCaja';
import { useToast } from '../../../../hooks/useToast';
import { formatoMoneda } from '../../../../utils/formatoMoneda';
import { totalConteo } from '../../../../utils/dinero';
import { cx } from '../../../../utils/clases';
import './ArqueoModal.css';

/**
 * Arqueo: contar el dinero de la caja por billetes y monedas (o escribir el total) y ver en vivo
 * la diferencia con lo esperado. Se usa al cerrar el turno y para registrar el conteo real al
 * confirmar un cierre automático.
 * `onGuardar({ conteo } | { montoContado }, observaciones)` debe devolver una promesa.
 * El padre le cambia la `key` en cada apertura.
 */
function ArqueoModal({ abierto, titulo, descripcion, esperado, denominaciones, textoGuardar = 'Cerrar turno', onClose, onGuardar }) {
  const toast = useToast();
  const [modo, setModo] = useState('denominaciones');
  const [conteo, setConteo] = useState({});
  const [total, setTotal] = useState(null);
  const [observaciones, setObservaciones] = useState('');
  const [confirmando, setConfirmando] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const contado = modo === 'denominaciones' ? totalConteo(conteo) : total ?? 0;
  const hayConteo = modo === 'denominaciones' ? Object.keys(conteo).length > 0 : total !== null;
  const diferencia = hayConteo ? contado - esperado : null;

  const guardar = async () => {
    setGuardando(true);
    try {
      await onGuardar(modo === 'denominaciones' ? { conteo } : { montoContado: total }, observaciones.trim() || undefined);
    } catch (error) {
      toast.error(error.message);
      setConfirmando(false);
    } finally {
      setGuardando(false);
    }
  };

  const pie = confirmando ? (
    <>
      <Button variante="secondary" onClick={() => setConfirmando(false)} disabled={guardando}>Volver a contar</Button>
      <Button variante={diferencia < 0 ? 'danger' : 'primary'} onClick={guardar} cargando={guardando}>Sí, {textoGuardar.toLowerCase()}</Button>
    </>
  ) : (
    <>
      <Button variante="secondary" onClick={onClose}>Cancelar</Button>
      <Button icono="check" onClick={() => setConfirmando(true)} disabled={!hayConteo}>{textoGuardar}</Button>
    </>
  );

  return (
    <Modal abierto={abierto} onClose={guardando ? undefined : onClose} titulo={titulo} descripcion={descripcion} tamano="lg" pie={pie}>
      <div className="arqueo">
        {/* Resumen siempre visible: esperado, contado y diferencia */}
        <div className={cx('arqueo__resumen', confirmando && 'arqueo__resumen--confirmando')} aria-live="polite">
          <div>
            <span>Debe haber</span>
            <strong className="tabular">{formatoMoneda(esperado)}</strong>
          </div>
          <div>
            <span>Contado</span>
            <strong className="tabular">{hayConteo ? formatoMoneda(contado) : '—'}</strong>
          </div>
          <div className="arqueo__diferencia">
            {hayConteo ? <DiferenciaCaja valor={diferencia} grande key={Math.sign(Math.round(diferencia))} /> : <span className="arqueo__pendiente">Cuenta el dinero</span>}
          </div>
        </div>

        {confirmando ? (
          <p className="arqueo__pregunta">
            {diferencia === 0 && 'La caja cuadra exacto. '}
            {diferencia > 0 && `Sobran ${formatoMoneda(diferencia)}. `}
            {diferencia < 0 && `Faltan ${formatoMoneda(-diferencia)}. `}
            Después de esto el turno queda cerrado y el administrador lo confirma.
          </p>
        ) : (
          <>
            <SegmentedControl
              etiqueta="Cómo contar"
              valor={modo}
              onCambiar={setModo}
              opciones={[{ valor: 'denominaciones', etiqueta: 'Billetes y monedas' }, { valor: 'total', etiqueta: 'Escribir el total' }]}
            />
            {modo === 'denominaciones'
              ? <ContadorDinero conteo={conteo} onCambiar={setConteo} denominaciones={denominaciones} />
              : <MoneyInput etiqueta="Total contado" tamano="lg" autoFocus value={total} onChange={setTotal} />}
            <Textarea
              etiqueta="Observaciones"
              filas={2}
              placeholder="Opcional: por qué falta o sobra, novedades del turno…"
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              maxLength={500}
            />
          </>
        )}
      </div>
    </Modal>
  );
}

export default ArqueoModal;
