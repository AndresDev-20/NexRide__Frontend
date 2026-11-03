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
- **Distribución:**
  - **Tablet y computador:** dos columnas. A la izquierda los productos; a la derecha el carrito, fijo.
  - **Celular:** una barra abajo con el número de productos y el total. Al tocarla, el carrito sube como un panel completo.
- **Aviso de caja cerrada:** "solo se puede cobrar por transferencia, Nequi u otros medios", con el enlace para abrirla si tienes permiso.
- **Buscador** (`BuscadorPos`):
  - Campo grande con **foco automático**.
  - El **lector de código de barras** escribe y da Enter, y el producto entra al carrito.
  - Escribiendo (nombre, referencia o moto) salen tarjetas grandes con precio y unidades disponibles. Los agotados se ven deshabilitados.
  - Enter con un código que no existe muestra el error y el campo tiembla.
- **Carrito** (`useCarrito` + `LineaCarrito`):
  - Si el producto ya está, suma 1. Cantidad con +/− grandes y quitar.
  - **Precio y descuento** por línea (botón de etiqueta), solo con `ventas.descuentos`.
  - Si la cantidad pasa del stock, la línea se pone roja ("Solo hay 3 en stock") y no deja cobrar.
  - Total animado e IVA incluido.
  - **Se guarda en el navegador** (por usuario): si se recarga la página, la venta a medias sigue ahí.
- **Cliente** (`ClientePos`): "Consumidor final" por defecto. Se busca por nombre, documento o teléfono, o se **registra rápido** con el modal de clientes, que llega con el documento ya escrito.
- **Cobro** (`CobroModal`):
  - **Efectivo:** botones de billetes rápidos (exacto y los siguientes montos redondos) y el **cambio en grande**, en verde.
  - **Pago mixto:** "Otro medio de pago" agrega una fila con lo que falta. Solo el efectivo da cambio, y la referencia se pide según el método.
  - **Crédito** (con `ventas.credito`):
    - Exige cliente. Si no hay, el cobro se cierra, se escoge o registra el cliente y el cobro **vuelve solo en crédito**.
    - Plazo de 8, 15 o 30 días (u otro), con la fecha de vencimiento.
    - Abono inicial opcional.
  - Sin caja abierta no aparece el efectivo.
- **Al terminar:**
  - **Check animado** (`CheckExito`) con el cambio.
  - **Venta exitosa** (`VentaExitosa`): total, **cambio en grande**, lo que queda debiendo (crédito) y el comprobante (`ComprobanteAcciones`) con vista previa en tirilla o carta, **Imprimir** y **Enviar por correo**.
  - **Nueva venta** con Enter.
- **Atajos** (`useAtajos`): **F2** buscar, **F4** cliente, **F8** cobrar, **Supr** quitar la última línea y **Enter** nueva venta (en la pantalla final). Las teclas F funcionan aunque el cursor esté en un campo.

### Ventas (`/ventas`)
- **Tarjetas de hoy:** número de ventas, total vendido, ticket promedio y utilidad (con permiso de costos) o lo vendido a crédito.
- **Filtros:** búsqueda (número, cliente o documento), fechas (hoy por defecto), vendedor (con `ventas.ver_todas`), forma de pago y estado.
- Las ventas a crédito muestran el semáforo de su cuenta, y las anuladas salen tachadas.
- Sin `ventas.ver_todas` cada vendedor ve **solo sus ventas** y sus tarjetas.

### Detalle (`/ventas/:id`)
- Cliente (con enlace), vendedor, forma de pago y caja/turno.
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
| `modules/ventas/components/` | `BuscadorPos`, `LineaCarrito`, `ClientePos`, `CobroModal`, `VentaExitosa` y `ComprobanteAcciones` |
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
