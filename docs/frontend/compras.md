# Frontend — Compras y cuentas por pagar (Fase 4)

Pantallas para registrar la mercancía que llega, manejar los proveedores y pagar lo que se les debe.
Usa la API de la Fase 4A (ver `Backend/docs/backend/compras.md`).

## Pantallas

| Ruta | Página | Permiso |
|---|---|---|
| `/compras` | `ComprasPage` | `compras.ver` |
| `/compras/nueva` | `NuevaCompraPage` (`?proveedor=ID` la abre con el proveedor escogido) | `compras.crear` |
| `/compras/:id` | `CompraDetallePage` | `compras.ver` |
| `/compras/proveedores` | `ProveedoresPage` | `compras.proveedores.ver` |
| `/compras/proveedores/:id` | `ProveedorDetallePage` | `compras.proveedores.ver` |
| `/compras/cuentas-por-pagar` | `CuentasPagarPage` (`?vista=vencidas` o `por_vencer`) | `compras.cuentas_pagar.ver` |
| `/compras/cuentas-por-pagar/:id` | `CuentaPagarDetallePage` | `compras.cuentas_pagar.ver` |

En el menú hay una sección **Compras** con tres ítems. El ítem "Compras" usa `excluir` (en `menu.js`) para no quedar marcado en las rutas de proveedores y cuentas.

### Proveedores
- Búsqueda (nombre, NIT o asesor) y filtro: todos, activos, con deuda, inactivos.
- La columna "Le debemos" trae el saldo pendiente.
- Crear y editar en un modal. Desactivar pide confirmación (un proveedor inactivo no recibe compras). Eliminar solo si no tiene compras.
- **Detalle:**
  - Datos de contacto y 4 tarjetas: comprado, abonado, le debemos y vencido.
  - Cuentas abiertas con semáforo y botón **Pagar**.
  - Últimas compras y últimos pagos.
  - Botón **Nueva compra**, que ya lleva el proveedor.

### Nueva compra (pensada para tablet)
1. **Proveedor:** se busca por nombre o NIT, o se crea en el momento. Fecha (no futura) y factura del proveedor.
2. **Productos:** con el lector de código de barras o el buscador. Si el producto ya está en la lista, **suma 1**.
3. **Cada línea** (`LineaCompra`):
   - Cantidad, costo, descuento (en pesos, total de la línea) e IVA.
   - Muestra en vivo el **costo neto**, el **costo promedio que va a quedar** y el total de la línea.
   - Muestra el margen que queda con el costo nuevo y un **precio sugerido**, que mantiene el margen actual redondeado a la centena. Solo se sugiere subir el precio, y solo si la diferencia pasa del 1 %.
   - El precio de venta nuevo es opcional. Si el margen queda por debajo del 10 %, aparece una alerta.
4. **Pago** (`PagoCompra`):
   - **Contado:** con qué se pagó.
   - **Crédito:** el vencimiento sale de la fecha más los días de crédito del proveedor ("Cambiar" deja escoger otra fecha). El abono inicial es opcional, no puede pasar del total, y la referencia se pide según el método.
5. **Resumen** (`ResumenCompra`): subtotal, descuento, IVA y total animado. En celular y tablet va en una **barra fija abajo**; en laptop, en una columna fija a la derecha.
6. **Registrar:** valida, pide confirmación con el resumen, muestra el **check animado** (`CheckExito`) y abre el detalle de la compra.
7. Si sales con la compra a medias, te pregunta antes (`useBlocker` y `beforeunload`).

Las cuentas de la pantalla son las mismas fórmulas del backend (`modules/compras/utils/calculosCompra.js`). El backend vuelve a calcular todo al guardar.

### Listado y detalle de compras
- **Listado:** búsqueda (número, factura o proveedor) y filtros por proveedor, forma de pago, estado y fechas. Las compras a crédito muestran el semáforo de su cuenta.
- **Detalle:**
  - Datos, líneas con costo neto y cambio de precio, totales, cuenta por pagar con barra de progreso y pagos.
  - **Anular** pide un motivo (`AnularModal`).
  - Si el backend no deja anular (falta stock o hay pagos activos), aparece un aviso amarillo con el porqué y un enlace a la cuenta.

### Cuentas por pagar
- **Tarjetas:** por pagar, vencido y vence en 7 días. **Al tocarlas se filtra** la lista.
- **Vistas:** abiertas, vencidas, por vencer, pagadas y todas.
- **Semáforo** (`SemaforoCuenta`): verde al día, amarillo por vencer, rojo vencida (late) y los días que faltan o que lleva vencida.
- **Registrar pago** (`PagoModal`):
  - El valor arranca con el saldo completo y no deja pasarlo.
  - La referencia es obligatoria si el método la exige.
  - Muestra cuánto se sigue debiendo después del pago.
- **Detalle:** saldo, vencimiento, barra de lo pagado (`ProgresoPago`), historial (`TablaPagos`) y **anular un pago** con motivo (el saldo vuelve a subir).

### En otras pantallas
- **Inicio:**
  - `AlertasCuentasPagar` muestra lo vencido y lo que vence esta semana. Solo aparece si hay algo.
  - Accesos rápidos a "Nueva compra" y "Cuentas por pagar".
- **Formulario de producto (paso 1):** selector de **proveedor principal**, visible solo con `compras.proveedores.ver`. Sin ese permiso el campo no se envía, así que no se borra el que tenga el producto.
- **Kardex:** los movimientos de una compra tienen un enlace "Ver compra" (con `compras.ver`).

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/compras/services/proveedores.service.js` | Listar, buscar, crear, editar, estado, eliminar y estado de cuenta |
| `modules/compras/services/compras.service.js` | Listar, obtener, registrar y anular |
| `modules/compras/services/cuentasPagar.service.js` | Listar, resumen, obtener, registrar pago y anular pago |
| `modules/compras/utils/calculosCompra.js` | Línea, totales, costo promedio, margen, precio sugerido y vencimiento |
| `modules/compras/hooks/useMetodosPago.js` | Métodos de pago activos |
| `modules/compras/components/` | `ProveedorModal`, `SemaforoCuenta`, `LineaCompra`, `PagoCompra`, `ResumenCompra`, `PagoModal`, `AnularModal`, `ProgresoPago` y `TablaPagos` |
| `components/CheckExito/` | Check animado de "¡Listo!" (compartido; lo usarán también las ventas) |
| `modules/dashboard/components/AlertasCuentasPagar/` | Alerta del inicio |

## Cómo probarlo
1. Crea un proveedor con 30 días de crédito y entra a su detalle → **Nueva compra**.
2. Escanea dos veces el mismo producto (debe quedar en 2) y busca otro por nombre.
3. Escribe un costo más alto que el actual: revisa el costo promedio nuevo, el margen y el precio sugerido ("Usar").
4. Pásala a **crédito** con un abono inicial y regístrala: debe salir el check y el detalle.
5. Intenta **anularla**: no deja porque tiene un pago. Ve a la cuenta, anula el pago y vuelve a anular la compra. El stock y el costo del producto vuelven a como estaban.
6. En **Cuentas por pagar** registra un pago con transferencia sin referencia (debe pedirla) y luego con referencia.
7. Entra como vendedor: no ve nada de compras (403).
