import { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { cx } from '../../utils/clases';
import './CodigoBarras.css';

// EAN-13 válido (13 dígitos con dígito de control correcto); si no, se dibuja como CODE128
const esEan13 = (codigo) => {
  if (!/^\d{13}$/.test(codigo)) return false;
  const suma = [...codigo.slice(0, 12)].reduce((t, d, i) => t + Number(d) * (i % 2 === 0 ? 1 : 3), 0);
  return (10 - (suma % 10)) % 10 === Number(codigo[12]);
};

/**
 * Dibuja un código de barras en SVG.
 *   <CodigoBarras valor="2012345678905" alto={50} />
 * Los colores son negro sobre blanco a propósito (en cualquier tema): es lo que leen los lectores.
 * Si el código no se puede dibujar, se muestra como texto.
 */
function CodigoBarras({ valor, alto = 50, ancho = 2, mostrarTexto = true, tamanoTexto = 14, className }) {
  const contenedor = useRef(null);
  const svg = useRef(null);

  useEffect(() => {
    if (!svg.current || !valor) return;
    try {
      JsBarcode(svg.current, valor, {
        format: esEan13(valor) ? 'EAN13' : 'CODE128',
        height: alto,
        width: ancho,
        displayValue: mostrarTexto,
        fontSize: tamanoTexto,
        margin: 4,
        background: '#ffffff',
        lineColor: '#000000'
      });
      contenedor.current?.classList.remove('codigo-barras--fallo');
    } catch {
      contenedor.current?.classList.add('codigo-barras--fallo');
    }
  }, [valor, alto, ancho, mostrarTexto, tamanoTexto]);

  if (!valor) return null;

  return (
    <span ref={contenedor} className={cx('codigo-barras', className)}>
      <svg ref={svg} className="codigo-barras__svg" role="img" aria-label={`Código de barras ${valor}`} />
      <span className="codigo-barras__texto">{valor}</span>
    </span>
  );
}

export default CodigoBarras;
