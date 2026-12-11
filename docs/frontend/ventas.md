# Frontend — Punto de venta y ventas (Fase 5, entrega 2)

El punto de venta (pensado para tablet), el listado y el detalle de ventas, y el comprobante
(vista previa, impresión y correo). Usa la API de la Fase 5A (ver `Backend/docs/backend/ventas.md`).

## Pantallas

| Ruta | Página | Permiso |
|---|---|---|
| `/pos` | `PosPage` | `ventas.crear` |
| `/ventas` | `VentasPage` | `ventas.ver` o `ventas.ver_todas` |
| `/ventas/:id` | `VentaDetallePage` | `ventas.ver` o `ventas.ver_todas` |

### Punto de venta (`/pos`)
- **Distribución** (rediseño del 2026-12-07):
  - Encabezado **Vender** con el estado de la caja.
  - Tarjeta de **Caja y vendedor**: la caja (abierta en verde o cerrada en naranja, con **Abrir caja** si tienes permiso) y el vendedor ("Tu nombre (tú)"). Si hay pedidos a caja esperando, un aviso lleva a Cobrar pedidos.
  - **Laptop y monitor:** dos tarjetas lado a lado. A la izquierda **Buscar o escanear** (queda fija al bajar); a la derecha **Venta**: productos, cliente, total, pago, notas, **Cancelar venta** y **Cobrar $ …**.
  - **Celular y tablet:** las tarjetas una debajo de otra y una barra fija abajo con el total; **Cobrar** baja hasta el pago.
- **Buscar o escanear** (`BuscadorPos`):
  - Campo grande con **foco automático** y una X para limpiar.
  - Sin búsqueda muestra "Listo para vender" con los atajos.
  - El **lector de código de barras** escribe y da Enter, y el producto entra al carrito.
  - Escribiendo (nombre, referencia o moto) salen filas grandes con foto, precio y unidades disponibles (verde, naranja si queda poco, rojo si está agotado). Tocar la fila la agrega. Los agotados se ven apagados.
  - Enter con un código que no existe muestra el error y el campo tiembla.
- **Productos en caja:** la tarjeta del buscador muestra un botón por cada forma de venderlo, por ejemplo "Suelta $ 2.000" y "Caja x 20 $ 15.000". Si se escanea el código de la caja, entra la caja.
- **Carrito** (`useCarrito` + `LineaCarrito`):
  - Cada línea se identifica por producto + caja (`claveLinea`): el mismo bombillo puede ir una vez por caja y otra suelto.
  - "Vender como" (Suelta / Caja x 20) cambia la línea de caja a unidad, con su precio. Si ya había una línea igual, las une.
  - El stock se revisa sumando las **unidades** de todas las líneas del producto.
  - La cantidad va en la forma escogida: junto a ella dice "cajas = 2.000 und" y debajo lo disponible en esa forma, por ejemplo "Disponible: 19 cajas + 97 sueltas (1.997 und)". Lo disponible descuenta lo que llevan las otras líneas del mismo producto. El botón + se detiene en el máximo.
  - Si el producto ya está, suma 1. Cantidad con +/− grandes y quitar.
  - **Precio y descuento** por línea (botón de etiqueta), solo con `ventas.descuentos`.
  - Si la cantidad pasa del stock, la línea se pone roja ("No alcanza: llevas 99 cajas y solo alcanzan 19 cajas (hay 1.997 und = 19 cajas + 97 sueltas)") con el botón "Dejar 19 cajas", y no deja cobrar.
  - En el buscador, el stock sale en unidades y en cajas completas ("1.997 und disp. · 19 cajas + 97 sueltas"), y cada botón de caja dice cuántas hay.
  - Total animado e IVA incluido.
  - **Se guarda en el navegador** (por usuario): si se recarga la página, la venta a medias sigue ahí.
- **Cliente** (`ClientePos`): "Consumidor final" por defecto. Se busca por nombre, documento o teléfono, o se **registra rápido** con el modal de clientes, que llega con el documento ya escrito.
- **Cobro** (`PanelCobro`), **dentro de la tarjeta Venta, sin ventana aparte** (2026-12-07). De arriba a abajo:
  - Tarjeta azul noche con **Subtotal**, descuento, IVA (y el recargo de la financiera) y **Total a cobrar** en cian, animado.
  - **Pago:** forma de pago (Contado, Crédito, Financiera) y un recuadro por pago con **Medio** y **Valor** (en efectivo, **Recibido**). "Otro medio de pago" agrega otro recuadro.
  - **Notas** (salen en el comprobante), el cambio o lo que falta, **Cancelar venta** (pide confirmación) y el botón grande **Cobrar $ …** (o F8).
  - Si el pago es con un medio que no es efectivo, toma el total exacto si no se escribe otro valor.
  - **Efectivo:** billetes rápidos (exacto y los siguientes montos redondos) y el **cambio en grande**, en verde.
  - **Dividir el pago:** agrega otro medio con lo que falta. Solo el efectivo da cambio, y la referencia se pide según el método.
  - Sin productos (o con líneas en rojo) el panel se ve apagado y "Registrar venta" dice por qué no se puede.
  - **Registrar venta** (o **F8**) queda fijo abajo del panel, con lo que falta o el cambio encima.
  - **Crédito** (con `ventas.credito`):
    - Exige cliente: "Escoger cliente" abre el buscador de clientes y el cobro sigue en crédito.
    - Plazo de 8, 15 o 30 días (u otro), con la fecha de vencimiento.
    - Abono inicial opcional.
  - **Financiera** (con `ventas.financiera`; ver `frontend/financieras.md`):
    - Exige cliente, igual que el crédito.
    - Botones grandes con cada financiera activa y su %. El % se puede cambiar solo con `ventas.descuentos`.
    - Muestra "Total productos + Recargo = Total cliente", la cuota inicial opcional (pagos normales) y lo que pone la financiera ("No entra a la caja").
    - Número de aprobación, cuotas y fecha de la primera cuota (opcionales): arma la lista de cuotas mensuales.
  - Sin caja abierta no aparece el efectivo.
- **Pedidos a caja** (si están activos; ver `frontend/pedidos.md`): se manejan en sus propias pantallas ("Pedido a caja" y "Cobrar pedidos"). Quien no cobra pedidos no vende aquí: ve un aviso que lo lleva a "Pedido a caja".
- **Piezas compartidas** con pedidos: `DisposicionVenta` (dos columnas y barra de abajo), `TarjetaVenta`, `CarritoLineas`, `TotalVenta`, `CajaVendedor`, `ClientePos` (con "Nuevo cliente") y el hook `useEstadoCaja`.
- **Al terminar:**
  - **Check animado** (`CheckExito`) con el cambio.
  - **Venta exitosa** (`VentaExitosa`): total, **cambio en grande**, lo que queda debiendo (crédito) y el comprobante (`ComprobanteAcciones`) con vista previa en tirilla o carta, **Imprimir** y **Enviar por correo**.
  - **Nueva venta** con Enter.
- **Atajos** (`useAtajos`): **F2** buscar, **F4** cliente, **F8** registrar la venta (o enviar a caja), **Supr** quitar la última línea y **Enter** nueva venta (en la pantalla final). Las teclas F funcionan aunque el cursor esté en un campo.

### Ventas (`/ventas`)
(En el detalle, una línea vendida por caja muestra la cantidad en cajas y debajo "Caja x 20 = 20 und".)

- **Tarjetas de hoy:** número de ventas, total vendido, ticket promedio y utilidad (con permiso de costos) o lo vendido a crédito.
- **Filtros:** búsqueda (número, cliente o documento), fechas (hoy por defecto), vendedor (con `ventas.ver_todas`), forma de pago y estado.
- Las ventas a crédito muestran el semáforo de su cuenta, y las anuladas salen tachadas.
- Sin `ventas.ver_todas` cada vendedor ve **solo sus ventas** y sus tarjetas.

### Detalle (`/ventas/:id`)
- **Encabezado destacado** (`venta-detalle__hero`): el total grande con contador animado, las etiquetas de tipo y estado, cuántos productos y unidades, y a la derecha tarjetas con cliente, vendedor, quién cobró y la caja (entran en cascada). Si la venta está anulada, el encabezado se apaga y el total sale tachado.
- Tarjeta **Resumen** con estilo de recibo (puntos guía entre nombre y valor), el total en una franja con el degradado de la marca y los pagos como filas con ícono.
- Cliente (con enlace), vendedor, quién cobró y el pedido (si vino de un pedido a caja), forma de pago y caja/turno.
- Venta por financiera: "Recargo" y "Total cliente" en los totales, y la tarjeta de la financiera con cuota inicial, lo que pone, aprobación, cuotas y el estado del cobro.
- Productos con el precio cobrado (y el de lista tachado si cambió), descuento e IVA.
- Totales, pagos con el cambio y la cuenta por cobrar con su semáforo.
- **Comprobante** con vista previa, impresión y correo.
- **Anular** (con `ventas.anular`): pide motivo y avisa cuánto efectivo sale de la caja. Si el backend no deja (por ejemplo, la caja está cerrada), aparece un aviso amarillo con el porqué y el enlace a la caja.

### En otras pantallas
- **Inicio:**
  - Tarjeta **"Ventas de hoy"** (`VentasHoy`), con el total animado.
  - El acceso "Nueva venta" ya funciona.
- **Menú:** "Punto de venta" y "Ventas" dejan de salir como "Pronto".
- Los enlaces a ventas que dejó la entrega 1 (movimientos de caja, detalle del cliente) ya funcionan.

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/ventas/services/ventas.service.js` | Registrar, listar, detalle, anular, resumen, comprobante (Blob) y enviar |
| `modules/ventas/utils/calculosVenta.js` | Totales del carrito (mismas fórmulas del backend), billetes rápidos y fechas |
| `modules/ventas/hooks/useCarrito.js` | Carrito guardado en el navegador por usuario |
| `modules/ventas/components/` | `BuscadorPos`, `LineaCarrito`, `ClientePos`, `PanelCobro`, `VentaExitosa` y `ComprobanteAcciones` |
| `modules/ventas/pages/` | `PosPage`, `VentasPage` y `VentaDetallePage` |
| `components/PdfVista/` | Vista previa de un PDF de la API (compartido) |
| `hooks/useAtajos.js` | Atajos de teclado de una pantalla |
| `utils/imprimir.js` | `imprimirPdf(blob)`: imprime con un iframe oculto, sin salir de la página |
| `utils/descargas.js` | Nuevo `obtenerArchivo()` (Blob y nombre); `descargarArchivo` lo usa |
| `modules/dashboard/components/VentasHoy/` | Tarjeta del inicio |

## Cómo probarlo
1. Abre la caja. En **Punto de venta**, escanea un producto dos veces (queda en 2) y busca otro escribiendo.
2. Sube la cantidad por encima del stock: la línea se pone roja y no deja cobrar.
3. Recarga la página: el carrito sigue ahí.
4. **F8:** toca un billete rápido y mira el cambio. Registra la venta y mira el check y el comprobante. Enter abre una nueva venta.
5. **Pago mixto:** efectivo más Nequi (pide la referencia).
6. **Crédito** sin cliente: "Escoger cliente" → "Registrar cliente" → vuelve en crédito; escoge 15 días.
7. **Ventas:** abre una venta en efectivo y anúlala. En la caja verás la salida del efectivo.
8. Entra como vendedor: sin botón de descuento, sin crédito y solo ve sus ventas.
