# Frontend — Financieras (2026-12-07)

Ventas a cuotas por medio de una financiera (Addi, Sistecrédito…), con su recargo, y el control de
lo que cada financiera le debe al almacén. Usa `/api/v1/financieras` y `POST /ventas`
(ver `Backend/docs/backend/financieras.md`).

## Pantallas

| Ruta | Página | Permiso | Qué hace |
|---|---|---|---|
| `/financieras` | `FinancierasPage` | `financieras.ver` o `financieras.gestionar` | Lista de financieras con su %, ventas y lo que deben. Crear, editar, activar y desactivar |
| `/financieras/cobros` | `CobrosFinancierasPage` | `financieras.ver` o `financieras.cobros` | Lo que deben por cada venta: registrar el pago o deshacerlo |

### Financieras (`/financieras`)
- **Tarjetas:** "Nos deben" (con cuántas ventas) y "Ya pagaron". Al tocarlas se abren los cobros filtrados.
- **Tabla:** nombre con NIT, asesor y teléfono; recargo; ventas; lo que debe; estado.
- **Nueva / Editar** (`FinancieraModal`): nombre, NIT, asesor, teléfono, correo, % de recargo (10 por defecto) y notas. Muestra en vivo cómo queda un producto de $ 10.000 con ese recargo.
- **Desactivar** pide confirmación: no aparece al vender, pero sus ventas y lo que debe siguen igual.
- Tocar una fila abre sus cobros (`/financieras/cobros?financieraId=2`).

### Cobros a financieras (`/financieras/cobros`)
- Tarjetas "Nos deben" (o "Addi debe" si se filtró una) y "Ya pagaron".
- Filtros: estado (pendientes, pagados, anulados, todos), financiera, fechas de la venta y búsqueda (venta, cliente o aprobación).
- **Registrar pago** (`RecibirCobroModal`): lo que llegó (por defecto lo financiado), la fecha y la referencia de la transferencia. Si llega menos, muestra cuánto descontó la financiera.
- **Deshacer** (con confirmación) si se marcó por error.
- Tocar una fila abre la venta.
- Se puede llegar filtrado: `?financieraId=2&estado=recibido`.

### En el punto de venta
- En el cobro aparece **Financiera** junto a Contado y Crédito (con `ventas.financiera` y al menos una financiera activa).
- Ver el detalle en `frontend/ventas.md` (PanelCobro). Los cálculos están en `modules/ventas/utils/calculosVenta.js`:
  - `calcularFinanciacion(total, %)` → `{ recargo, totalCliente }` (pesos enteros, igual que el backend).
  - `fechasDeCuotas(primeraFecha, n, valor)` → cuotas mensuales (si el mes no tiene ese día, queda el último).

### En otras pantallas
- **Ventas:** filtro "Financiera" en forma de pago; badge azul; el total muestra lo que paga el cliente.
- **Detalle de la venta:** recargo, total cliente y la tarjeta de la financiera con el estado del cobro.
- **Venta exitosa:** "Financiera Addi" y "Pone la financiera".
- **Menú:** "Financieras" y "Cobros a financieras" en Finanzas.

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/financieras/services/financieras.service.js` | Llamadas a la API |
| `modules/financieras/hooks/useFinancieras.js` | Financieras activas para el punto de venta |
| `modules/financieras/components/FinancieraModal/` | Crear y editar |
| `modules/financieras/components/RecibirCobroModal/` | Registrar lo que pagó la financiera |
| `modules/financieras/pages/FinancierasPage.*`, `CobrosFinancierasPage.*` | Pantallas |
| `modules/ventas/components/PanelCobro/` | Tipo "Financiera" en el cobro |
| `components/Icon/iconos.jsx` | Íconos `bank` y `send` |

## Cómo probarlo
1. Con el administrador, crea una financiera en **Finanzas → Financieras** (10 %).
2. En el punto de venta agrega un producto, escoge un cliente y en el panel de cobro (a la derecha) toca **Financiera**.
3. Escoge la financiera: revisa el recargo y el total cliente. Pon una cuota inicial en efectivo (o nada) y, si quieres, 6 cuotas.
4. Cobra: el comprobante muestra el recargo y lo financiado. La caja solo sube con la cuota inicial.
5. En **Cobros a financieras** aparece pendiente. **Registrar pago** lo pasa a "Pagado".
