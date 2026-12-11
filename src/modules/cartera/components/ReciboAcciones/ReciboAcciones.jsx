import { useState } from 'react';
import Button from '../../../../components/Button/Button';
import SegmentedControl from '../../../../components/SegmentedControl/SegmentedControl';
import PdfVista from '../../../../components/PdfVista/PdfVista';
import { obtenerReciboPdf } from '../../services/cartera.service';
import { useToast } from '../../../../hooks/useToast';
import { imprimirPdf } from '../../../../utils/imprimir';
import { guardarBlob } from '../../../../utils/descargas';
import './ReciboAcciones.css';

/**
 * Recibo de abono: vista previa (tirilla o carta), imprimir y descargar.
 * Se usa al registrar un abono y al ver un recibo desde el listado.
 * `estado` hace que la vista se recargue si el recibo se anula.
 */
function ReciboAcciones({ numero, estado, formatoInicial = 'tirilla', mostrarVista = true }) {
  const toast = useToast();
  const [formato, setFormato] = useState(formatoInicial);
  const [ocupado, setOcupado] = useState(null);

  const conPdf = async (accion, hacer) => {
    setOcupado(accion);
    try {
      await hacer(await obtenerReciboPdf(numero, formato));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setOcupado(null);
    }
  };

  return (
    <div className="recibo-acciones">
      <div className="recibo-acciones__barra">
        <SegmentedControl
          etiqueta="Formato"
          valor={formato}
          onCambiar={setFormato}
          tamano="sm"
          opciones={[{ valor: 'tirilla', etiqueta: 'Tirilla 80 mm' }, { valor: 'carta', etiqueta: 'Carta' }]}
        />
        <div className="recibo-acciones__botones">
          <Button icono="printer" onClick={() => conPdf('imprimir', imprimirPdf)} cargando={ocupado === 'imprimir'}>Imprimir</Button>
          <Button
            variante="secondary"
            icono="download"
            onClick={() => conPdf('descargar', (blob) => guardarBlob(blob, `recibo-${numero}${formato === 'tirilla' ? '-tirilla' : ''}.pdf`))}
            cargando={ocupado === 'descargar'}
          >
            Descargar
          </Button>
        </div>
      </div>

      {mostrarVista && (
        <PdfVista
          cargar={() => obtenerReciboPdf(numero, formato)}
          clave={`${numero}-${formato}-${estado}`}
          formato={formato}
          titulo="Vista previa del recibo"
        />
      )}
    </div>
  );
}

export default ReciboAcciones;
