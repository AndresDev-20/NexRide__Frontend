# Frontend — Pedidos a caja (2026-12-07)

El vendedor arma el pedido en **Pedido a caja** y lo envía; el cajero lo recibe en **Cobrar pedidos**
(con una alerta en cualquier pantalla), lo ajusta si hace falta y lo cobra de contado, a crédito o
por financiera. Usa `/api/v1/pedidos` (ver `Backend/docs/backend/pedidos.md`).

Se activa en **Configuración → Caja → Pedidos a caja**. Apagado, nada de esto aparece.

## Pantallas

| Ruta | Página | Permiso | Qué hace |
|---|---|---|---|
| `/pedidos/nuevo` | `NuevoPedidoPage` | `pedidos.crear` | El vendedor escoge productos y cliente y envía el pedido |
| `/pedidos/cobrar` | `CobrarPedidosPage` | `pedidos.cobrar` | La cola de pedidos y el cobro del pedido escogido |
| `/pedidos/cobrar?pedido=12` | igual | igual | Llega con ese pedido abierto (desde la alerta o el historial) |
| `/pedidos` | `PedidosPage` | `pedidos.crear`, `pedidos.cobrar` o `pedidos.ver_todos` | Historial (todos los estados). El vendedor ve "Mis pedidos" |

### Pedido a caja (`/pedidos/nuevo`, vendedor)
- Igual de cómodo que el punto de venta: **Buscar o escanear** a la izquierda y la tarjeta **Pedido** a la derecha.
- En el pedido: productos con cantidad (+/−), el **cliente** (buscar o "Nuevo cliente"), el total, **Notas para la caja**, **Cancelar pedido** y **Enviar pedido** (o F8).
- **Precio y descuento por línea solo con `ventas.descuentos`.** Sin el permiso no sale el botón y el backend responde 403 si se intenta.
- No hay cobro: al enviar sale el check "¡Pedido enviado a la caja!" y la pantalla queda lista para el siguiente cliente.
- El pedido a medias se guarda en el navegador (clave `nexride:pedido:<usuario>`), aparte del carrito del punto de venta.
- Atajos: F2 buscar, F4 cliente, F8 enviar, Supr quitar la última línea.

### Cobrar pedidos (`/pedidos/cobrar`, cajero)
- **Arriba, el resumen** (con contadores animados): cuántos pedidos esperan (el ícono late si hay), cuánto suman y el estado de la caja. Si la caja está cerrada sale el enlace **Abrir** y se avisa que sin caja no se cobra en efectivo.
- **Los pedidos en tarjetas** (`TarjetaPedido`), del más viejo al más nuevo, que entran en cascada. Cada tarjeta muestra:
  - Número, hace cuánto y la marca **Nuevo** (pulsa) si llegó hace menos de 3 minutos.
  - Vendedor (con su avatar) y cliente (o "Consumidor final").
  - Hasta 4 productos con foto, cantidad, presentación, descuento y valor; el resto como "+N más".
  - La nota del vendedor y el total.
  - Dos botones: **Rechazar** y **Cobrar**.
- Buscador por número, cliente o vendedor. La cola se actualiza sola cada 15 segundos y al instante con el evento `nexride:pedidos`.
- **Rechazar** pide el motivo (`AnularModal`) y cancela el pedido. La tarjeta se encoge y desaparece.
- **Cobrar** abre la **ventana de cobro** (`CobrarPedidoModal`):
  - Izquierda: el vendedor, la nota, los productos del pedido (solo lectura, con aviso si alguno ya no tiene stock) y el **cliente ya seleccionado**, que se puede cambiar o registrar (necesario para crédito o financiera; se avisa).
  - Derecha (fija al bajar): el cobro completo (`PanelCobro`): contado, crédito o financiera, medio y valor, otro medio de pago, notas del comprobante y **Cobrar**.
  - Las secciones entran deslizándose una tras otra. Esc o la X la cierran sin cobrar.
  - Al cobrar: la ventana se cierra, la tarjeta sale, check animado "¡Pedido P-… cobrado!" y después el comprobante.
- Si otro cajero ya lo cobró o lo cancelaron, sale el aviso, la ventana se cierra y la cola se recarga.
- `/pedidos/cobrar?pedido=12` llega con la ventana de ese pedido abierta.

### Alerta de pedido nuevo
- A quien tiene `pedidos.cobrar`, en **cualquier pantalla**, le sale el aviso "¡Nuevo pedido para cobrar! P-00012 de Juan · $ 45.000" con el botón **Cobrar**, que abre ese pedido.
- `useAlertaPedidos` mira `ultimo` de `GET /pedidos/estado` (cada 15 s): avisa cuando llega un número nuevo. No avisa al cargar la página ni de los pedidos que envió uno mismo.

### Punto de venta
- Con los pedidos activos, quien **no** tiene `pedidos.cobrar` no vende en `/pos`: ve un aviso con el botón **Ir a Pedido a caja** y el menú le esconde "Punto de venta". El backend también lo exige (403).
- Quien cobra ve en el punto de venta cuántos pedidos esperan, con enlace a Cobrar pedidos.

### Menú (Operación, solo con pedidos activos)
- **Pedido a caja** (`pedidos.crear`), **Cobrar pedidos** (`pedidos.cobrar`, con el contador que rebota) e **Historial de pedidos**.

### Detalle de la venta
- "Cobró: Ana · Pedido P-00012" cuando la venta salió de un pedido.

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/pedidos/pages/NuevoPedidoPage.*` | Pedido a caja (vendedor) |
| `modules/pedidos/pages/CobrarPedidosPage.*` | Cobrar pedidos (cajero): resumen, tarjetas, rechazo y cobro |
| `modules/pedidos/components/TarjetaPedido/` | La tarjeta de un pedido con Rechazar y Cobrar |
| `modules/pedidos/components/CobrarPedidoModal/` | La ventana flotante de cobro del pedido |
| `modules/pedidos/pages/PedidosPage.*` | Historial |
| `modules/pedidos/hooks/usePedidosCaja.js` | `{ activo, pendientes, ultimo }` cada 15 s, al volver a la pestaña y con el evento |
| `modules/pedidos/hooks/useAlertaPedidos.js` | El aviso de pedido nuevo (se usa en `DashboardLayout`) |
| `modules/pedidos/services/pedidos.service.js` | Llamadas a la API. `avisarCambioPedidos()` lanza el evento `nexride:pedidos` |
| `layouts/DashboardLayout/DashboardLayout.jsx` | Consulta el estado una sola vez y se lo pasa al menú; monta la alerta |
| `layouts/DashboardLayout/Sidebar.*`, `menu.js` | Ítems con `pedidos`, `contador` y `sinPedidos` |
| `context/ToastContext.jsx`, `components/Toast/` | Los avisos aceptan `accion: { texto, onClick }` (botón) |
| `modules/ventas/components/` | Piezas compartidas con el punto de venta: `DisposicionVenta`, `TarjetaVenta`, `CarritoLineas`, `ClientePos`, `TotalVenta`, `CajaVendedor`, `PanelCobro` |
| `modules/ventas/hooks/useCarrito.js` | `useCarrito(usuarioId, espacio)`: 'pos', 'pedido' o 'cobro'; `cargarPedido()` |
| `modules/caja/hooks/useEstadoCaja.js` | ¿Hay caja abierta? (punto de venta y cobro de pedidos) |
| `modules/configuracion/components/CajaTab/` | Switch "Pedidos a caja" |

## Cómo probarlo
1. Como administrador, activa **Configuración → Caja → Pedidos a caja** y guarda. En el menú salen "Pedido a caja", "Cobrar pedidos" e "Historial de pedidos".
2. Entra como vendedor (en otro navegador o ventana privada). "Punto de venta" ya no aparece. Abre **Pedido a caja**, agrega productos, escoge o registra el cliente y toca **Enviar pedido**.
3. Como administrador, en cualquier pantalla sale el aviso "¡Nuevo pedido para cobrar!". Toca **Cobrar**: llegas a Cobrar pedidos con la ventana de cobro abierta, con los productos y el cliente.
4. Cobra a crédito o por financiera. Prueba también **Rechazar** en otra tarjeta: pide el motivo y el pedido queda cancelado en el historial. En **Ventas** la venta sale a nombre del vendedor y el detalle dice quién cobró.
