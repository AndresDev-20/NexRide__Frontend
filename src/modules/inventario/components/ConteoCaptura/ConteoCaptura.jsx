import { useRef, useState } from 'react';
import Button from '../../../../components/Button/Button';
import Badge from '../../../../components/Badge/Badge';
import Icon from '../../../../components/Icon/Icon';
import ProductoMiniatura from '../ProductoMiniatura/ProductoMiniatura';
import TecladoNumerico from '../TecladoNumerico/TecladoNumerico';
import { formatoNumero } from '../../../../utils/formatoMoneda';
import { UNIDADES } from '../../services/inventario.service';
import './ConteoCaptura.css';

/**
 * Tarjeta para escribir cuántos hay de un producto (con teclado en pantalla para tablet).
 * - `producto`: lo que devuelve buscarCodigoConteo, o una fila de la lista de productos del conteo.
 * - Si se escaneó una caja (`producto.presentacion`), la cantidad va en cajas y se muestra el
 *   total en unidades.
 * - `onGuardar({ cantidad, modo })`: "fijar" deja la cantidad; "sumar" la suma a lo ya contado.
 * - Si con la tarjeta abierta se escanea OTRO producto, el lector escribe el código en el campo
 *   de cantidad. Más de 7 cifras no es una cantidad: se toma como código y con el Enter se llama
 *   `onOtroCodigo(codigo)` (no se guarda nada).
 */
function ConteoCaptura({ producto, guardando, onGuardar, onCerrar, onOtroCodigo }) {
  const [texto, setTexto] = useState('');
  const codigoEscaneado = useRef(null);
  const caja = producto.presentacion;
  const cantidad = texto === '' ? null : Number(texto);
  const enUnidades = cantidad === null ? null : cantidad * (caja?.unidades ?? 1);
  const bloqueado = Boolean(producto.enOtroConteo);
  const unidad = UNIDADES[producto.unidad]?.toLowerCase() ?? 'unidades';

  const guardar = (modo) => {
    if (cantidad === null || guardando || bloqueado) return;
    if (modo === 'sumar' && cantidad < 1) return;
    onGuardar({ cantidad, modo });
  };

  return (
    <section className="conteo-captura" aria-label={`Contar ${producto.nombre}`}>
      <header className="conteo-captura__cabecera">
        <ProductoMiniatura imagenUrl={producto.imagenUrl} nombre={producto.nombre} tamano="md" />
        <div className="conteo-captura__producto">
          <strong className="conteo-captura__nombre">{producto.nombre}</strong>
          <span className="conteo-captura__detalle">
            {producto.referencia}
            {producto.ubicacion && <> · <Icon nombre="store" tamano={13} /> {producto.ubicacion}</>}
          </span>
        </div>
        <Button variante="ghost" icono="close" soloIcono aria-label="Cerrar sin guardar" onClick={onCerrar} disabled={guardando} />
      </header>

      <div className="conteo-captura__datos">
        <Badge variante="neutral">Sistema: {formatoNumero(producto.stockActual)}</Badge>
        {producto.contado && <Badge variante="primary" icono="check">Ya contado: {formatoNumero(producto.cantidad)}</Badge>}
        {caja && <Badge variante="accent" icono="box">{caja.nombre} x {caja.unidades}</Badge>}
      </div>

      {bloqueado ? (
        <p className="conteo-captura__aviso">
          <Icon nombre="alert-triangle" tamano={18} />
          Este producto ya se está contando en el conteo {producto.enOtroConteo}. Termínalo o cancélalo primero.
        </p>
      ) : (
        <>
          {producto.enAlcance === false && (
            <p className="conteo-captura__nota">
              <Icon nombre="info" tamano={16} />
              Es de {producto.categoria ? <>la categoría <strong>{producto.categoria}</strong></> : 'otra categoría'}, fuera de este conteo. Igual lo puedes contar.
            </p>
          )}
          <label className="conteo-captura__pantalla">
            <span className="conteo-captura__etiqueta">{caja ? `¿Cuántas ${caja.nombre.toLowerCase()}s hay?` : '¿Cuántos hay?'}</span>
            <input
              className="conteo-captura__valor"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              placeholder="0"
              value={texto}
              onChange={(e) => {
                const valor = e.target.value;
                if (codigoEscaneado.current !== null || valor.replace(/\D/g, '').length > 7 || /[a-z]/i.test(valor)) {
                  // El campo se vacía en cada letra: se va armando el código aparte
                  codigoEscaneado.current = (codigoEscaneado.current ?? '') + valor.trim();
                  setTexto('');
                  return;
                }
                setTexto(valor.replace(/\D/g, ''));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (codigoEscaneado.current !== null) {
                    const codigo = codigoEscaneado.current;
                    codigoEscaneado.current = null;
                    setTexto('');
                    onOtroCodigo?.(codigo);
                    return;
                  }
                  guardar('fijar');
                }
                if (e.key === 'Escape') onCerrar();
              }}
              aria-label="Cantidad contada"
            />
            <span className="conteo-captura__unidad">
              {caja && enUnidades !== null ? `= ${formatoNumero(enUnidades)} ${unidad}` : unidad}
            </span>
          </label>

          <TecladoNumerico valor={texto} onCambiar={setTexto} disabled={guardando} />

          <div className="conteo-captura__acciones">
            {producto.contado && (
              <Button variante="secondary" icono="plus" onClick={() => guardar('sumar')} disabled={!cantidad} cargando={guardando}>
                Sumar a lo contado
              </Button>
            )}
            <Button icono="check" onClick={() => guardar('fijar')} disabled={cantidad === null} cargando={guardando} className="conteo-captura__guardar">
              {producto.contado ? 'Reemplazar' : 'Guardar'}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}

export default ConteoCaptura;
