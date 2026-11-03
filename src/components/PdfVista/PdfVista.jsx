import { useEffect, useState } from 'react';
import Skeleton from '../Skeleton/Skeleton';
import EmptyState from '../EmptyState/EmptyState';
import { cx } from '../../utils/clases';
import './PdfVista.css';

/**
 * Vista previa de un PDF que entrega la API (comprobantes, recibos).
 *   <PdfVista cargar={() => obtenerComprobante(id, formato)} clave={`${id}-${formato}`} formato="tirilla" />
 * - `cargar()` devuelve una promesa con el Blob del PDF. Se vuelve a llamar cuando cambia `clave`.
 * - `formato="tirilla"` muestra un marco angosto (80 mm), como sale de la impresora POS.
 */
function PdfVista({ cargar, clave, formato = 'carta', titulo = 'Vista previa del comprobante' }) {
  const [estado, setEstado] = useState({ clave: null, url: null, error: null });

  useEffect(() => {
    let vigente = true;
    let url = null;
    cargar()
      .then((blob) => {
        url = URL.createObjectURL(blob);
        if (vigente) setEstado({ clave, url, error: null });
        else URL.revokeObjectURL(url);
      })
      .catch((error) => vigente && setEstado({ clave, url: null, error }));
    return () => {
      vigente = false;
      if (url) URL.revokeObjectURL(url);
    };
    // `cargar` cambia en cada render del padre: la recarga la decide `clave`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave]);

  if (estado.clave !== clave) return <Skeleton forma="rectangulo" alto={formato === 'tirilla' ? '24rem' : '28rem'} />;
  if (estado.error) return <EmptyState compacto variante="error" descripcion={estado.error.message} />;

  return (
    <div className={cx('pdf-vista', `pdf-vista--${formato}`)}>
      {/* #toolbar=0: sin la barra del visor; se imprime con los botones de NexRide */}
      <iframe src={`${estado.url}#toolbar=0&navpanes=0`} title={titulo} className="pdf-vista__marco" />
    </div>
  );
}

export default PdfVista;
