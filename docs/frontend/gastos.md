# Frontend — Gastos (Fase 7)

Gastos del negocio (arriendo, servicios, nómina…): aviso de lo que vence, calendario de
vencimientos, registrar y pagar (con o sin salida de la caja), gastos que se repiten cada mes
y gráfica por categoría. Usa `/api/v1/gastos` y `/api/v1/categorias-gasto` (ver
`Backend/docs/backend/gastos.md`).

## Pantallas

| Ruta | Página | Permiso | Qué hace |
|---|---|---|---|
| `/gastos` | `GastosPage` | `gastos.ver` | Aviso, tarjetas, lista o calendario y dona por categoría |
| `/gastos/:id` | `GastoDetallePage` | `gastos.ver` | Detalle, pago, anulación y repetición mensual |
| `/gastos/categorias` | `CategoriasGastoPage` | `gastos.ver` | Categorías: crear, editar, activar o desactivar |

### Gastos (`/gastos`)
- **Aviso de vencimientos** (`AlertaVencimientos`):
  - Muestra los vencidos y los que vencen en los próximos 3 días, con su botón **Pagar**.
  - Si hay vencidos, el aviso es rojo y el ícono late. Si no hay nada que avisar, no aparece.
- **Tarjetas:** por pagar, vencido, vence en 7 días y pagado este mes. Al tocarlas se filtra la lista.
- **Lista:**
  - Cada gasto muestra la descripción, el ícono 🔁 si se repite, la categoría, el mes (en los recurrentes) y a quién se le paga.
  - Debajo: el semáforo con la fecha de vencimiento (o "Pagado el…"), el monto (tachado si está anulado) y el botón **Pagar**.
  - Filtros: por pagar, vencidos, vencen pronto, pagados, anulados y todos; además, categoría y búsqueda.
- **Vencimientos** (`CalendarioGastos`):
  - El mes en una cuadrícula de lunes a domingo, con los días entrando en cascada.
  - Cada gasto sale el día en que vence: rojo si está vencido, amarillo si vence pronto, azul si está pendiente, verde si está pagado. Hoy va resaltado en cian.
  - Flechas para cambiar de mes, "Hoy" para volver, y el total que vence en el mes.
  - **En celular** se ve como una lista agrupada por día.
- **Por categoría** (`GastosPorCategoria`):
  - Dona del mes o del año con el total en el centro.
  - Debajo, lo pagado y lo que falta por pagar. No cuenta los anulados.
  - En monitor va al lado de la lista; en pantallas más pequeñas, debajo.
- Se puede llegar filtrado: `/gastos?filtro=vencido` o `?filtro=proximos` (lo usa el dashboard).

### Detalle (`/gastos/:id`)
- Monto en grande, semáforo, vencimiento, fecha, quién lo registró (o "El sistema" si lo generó la repetición) y notas.
- Si es una copia de un recurrente: el enlace al gasto original y el mes.
- **Pago:** fecha, medio y referencia, quién pagó, y si salió de la caja (con enlace al turno).
- **Anulado:** bloque rojo con el motivo, quién y cuándo, y si el efectivo volvió a la caja.
- **Se repite cada mes** (solo en el gasto original): el interruptor para activar o apagar la repetición y la tabla de los meses que ya generó, con su estado.
- **Acciones según el estado y los permisos:**
  - Sin pagar: **Pagar** (`gastos.pagar`), **Editar** (`gastos.editar`) y **Eliminar** (`gastos.eliminar`, con confirmación).
  - Pagado: **Anular** (`gastos.eliminar`, con motivo).

### Categorías (`/gastos/categorias`)
- Tabla con el nombre, la descripción y cuántos gastos tiene cada una, con el interruptor de activa o inactiva y el botón Editar.
- No se borran. Una inactiva no aparece al registrar un gasto nuevo, pero los gastos viejos la conservan.

## Componentes

| Componente | Para qué |
|---|---|
| `GastoModal` | Registrar o editar. Categoría, monto, descripción, a quién se le paga, fecha, vencimiento (atajos: el mismo día, en 15 días, fin de mes) y notas. Al registrar: "Se repite cada mes" y "Ya está pagado" (despliega los campos del pago) |
| `PagoGastoModal` | Pagar un gasto |
| `CamposPagoGasto` | Los campos del pago, compartidos por los dos modales |
| `CalendarioGastos` | Calendario de vencimientos |
| `AlertaVencimientos` | Aviso de vencidos y de los que vencen pronto |
| `GastosPorCategoria` | Dona por categoría |
| `CategoriaGastoModal` | Crear o editar una categoría |

`CamposPagoGasto` maneja el método de pago, la referencia (si el método la pide) y la fecha:
- **Con efectivo** aparece la casilla **"Sale de la caja"**, marcada por defecto.
  - Con la caja abierta muestra "En la caja hay $ X; después quedan $ Y", y avisa en rojo si no alcanza.
  - Con la caja cerrada, la casilla se desactiva y el pago se registra por fuera de la caja.
- **Desde la caja** el pago sale hoy, así que la fecha solo se pide cuando no sale de la caja.

**Hooks y utilidades**
- `hooks/useEstadoCaja`: si la caja está abierta y cuánto efectivo hay. Necesita `caja.ver`; si no lo tiene, deja intentar y el backend decide.
- `hooks/usePagoGasto`: el flujo modal → check animado "¡Gasto pagado!" → aviso.
- `utils/pago.js`: convierte el formulario del pago en lo que espera la API.
- `utils/calendario.js`: nombre del mes, sumar meses y los días de la cuadrícula.

**Se reutilizan:** `SemaforoCuenta`, `AnularModal` y `useMetodosPago` (de compras); `GraficaDona`, `CheckExito`, `StatCard`, `Table` y `ConfirmDialog`.

## Cambios pequeños en lo que ya existía
- **Menú:** "Gastos" ya no dice "pronto", y se agregó "Categorías de gastos".
- **Router**, `api/endpoints.js` y `utils/permisos.js` (`GASTOS_CREAR`, `EDITAR`, `ELIMINAR`, `PAGAR`).
- **`utils/fechas.js`:** `sumarDias` y `finDeMes`.
- **Dashboard (Atención):** bloque **Gastos** con lo vencido y lo que vence en 7 días, que lleva a la lista filtrada.
- **Caja:** los movimientos "Gasto" y "Gasto anulado". El concepto enlaza al gasto, igual que las ventas.
- **Backend:** el listado de gastos acepta `venceDesde` y `venceHasta`, para el calendario (con su prueba).

## Cómo probarlo
1. Registra el arriendo con "Se repite cada mes" y un vencimiento de hace dos meses. Al reiniciar el backend (o a la siguiente hora) se crean los meses que faltan.
2. Mira el aviso, las tarjetas y el calendario. Cambia de mes con las flechas.
3. **Pago desde la caja:** abre la caja y paga un gasto en efectivo. Revisa que el egreso aparezca en la caja, con su enlace al gasto.
4. Anula ese gasto: el efectivo vuelve a la caja.
5. **Caja cerrada:** paga otro gasto en efectivo. "Sale de la caja" queda desactivada y se pide la fecha.
6. En el detalle del arriendo, apaga "Se repite cada mes".
7. Prueba en el celular: el calendario se vuelve una lista y las tablas, tarjetas.
