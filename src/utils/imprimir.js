/**
 * Imprime un PDF (Blob) sin salir de la página: lo carga en un iframe oculto y abre el
 * diálogo de impresión del navegador. Sirve para la tirilla (impresora POS) y la carta.
 * Si el navegador no deja imprimir el iframe, abre el PDF en una pestaña nueva.
 */
export const imprimirPdf = (blob) => new Promise((resolve) => {
  const url = URL.createObjectURL(blob);
  const marco = document.createElement('iframe');
  marco.className = 'imprimir-pdf';
  marco.setAttribute('aria-hidden', 'true');
  Object.assign(marco.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
  marco.src = url;

  const limpiar = () => {
    marco.remove();
    URL.revokeObjectURL(url);
  };

  marco.onload = () => {
    try {
      marco.contentWindow.focus();
      marco.contentWindow.print();
    } catch {
      window.open(url, '_blank', 'noopener');
    }
    // El diálogo de impresión ya tomó el documento; se limpia después
    setTimeout(limpiar, 60000);
    resolve();
  };
  document.body.appendChild(marco);
});
