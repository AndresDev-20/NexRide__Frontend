import { useState } from 'react';
import Button from '../../../../components/Button/Button';
import Input from '../../../../components/Input/Input';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import PdfVista from '../../../../components/PdfVista/PdfVista';
import { obtenerComprobante, enviarComprobante } from '../../services/ventas.service';
import { useToast } from '../../../../hooks/useToast';
import { imprimirPdf } from '../../../../utils/imprimir';
import './ComprobanteAcciones.css';

/**
 * Comprobante de una venta: vista previa (tirilla o carta), imprimir y enviar por correo.
 * Se usa al terminar una venta en el punto de venta y en el detalle de la venta.
 * `formatoInicial` sale de la configuración (Comprobantes → formato).
 */
function ComprobanteAcciones({ venta, formatoInicial = 'tirilla', mostrarVista = true }) {
  const toast = useToast();
  const [formato, setFormato] = useState(formatoInicial);
  const [imprimiendo, setImprimiendo] = useState(false);
  const [correo, setCorreo] = useState({ abierto: false, email: venta.cliente?.email ?? '', enviando: false });

  const imprimir = async () => {
    setImprimiendo(true);
    try {
      await imprimirPdf(await obtenerComprobante(venta.id, formato));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setImprimiendo(false);
    }
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setCorreo((c) => ({ ...c, enviando: true }));
    try {
      const mensaje = await enviarComprobante(venta.id, { email: correo.email.trim() || undefined, formato: 'carta' });
      toast.exito(mensaje);
      setCorreo((c) => ({ ...c, abierto: false, enviando: false }));
    } catch (error) {
      toast.error(error.message);
      setCorreo((c) => ({ ...c, enviando: false }));
    }
  };

  return (
    <div className="comprobante-acciones">
      <div className="comprobante-acciones__barra">
        <SegmentedControl
          etiqueta="Formato"
          valor={formato}
          onCambiar={setFormato}
          tamano="sm"
          opciones={[{ valor: 'tirilla', etiqueta: 'Tirilla 80 mm' }, { valor: 'carta', etiqueta: 'Carta' }]}
        />
        <div className="comprobante-acciones__botones">
          <Button icono="printer" onClick={imprimir} cargando={imprimiendo}>Imprimir</Button>
          <Button variante="secondary" icono="inbox" onClick={() => setCorreo((c) => ({ ...c, abierto: !c.abierto }))} aria-expanded={correo.abierto}>Enviar por correo</Button>
        </div>
      </div>

      {correo.abierto && (
        <form className="comprobante-acciones__correo" onSubmit={enviar}>
          <Input
            type="email"
            etiqueta="Correo del cliente"
            placeholder="cliente@correo.com"
            value={correo.email}
            onChange={(e) => setCorreo((c) => ({ ...c, email: e.target.value }))}
            autoFocus
            required
          />
          <Button type="submit" icono="check" cargando={correo.enviando}>Enviar</Button>
        </form>
      )}

      {mostrarVista && (
        <PdfVista cargar={() => obtenerComprobante(venta.id, formato)} clave={`${venta.id}-${formato}-${venta.estado}`} formato={formato} />
      )}
    </div>
  );
}

export default ComprobanteAcciones;
