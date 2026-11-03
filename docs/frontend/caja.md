# Frontend — Caja y clientes (Fase 5, entrega 1)

Pantallas de caja (turno, ingresos y retiros, cierre con conteo, confirmación, historial y cuadre)
y de clientes. Usan la API de la Fase 5A (ver `Backend/docs/backend/caja.md` y `ventas.md`).

## Pantallas

| Ruta | Página | Permiso |
|---|---|---|
| `/caja` | `CajaPage` | `caja.ver` |
| `/caja/historial` | `HistorialCajaPage` (`?vista=cuadre\|turnos&estado=cerrado`) | `caja.historial` |
| `/caja/turnos/:id` | `TurnoDetallePage` | `caja.ver` o `caja.historial` |
| `/clientes` | `ClientesPage` | `ventas.clientes.ver` |
| `/clientes/:id` | `ClienteDetallePage` | `ventas.clientes.ver` |

### Caja (`/caja`)
- **Cerrada** (`CajaCerrada`):
  - Muestra la base sugerida. Solo con `caja.gestionar` se puede escribir otra base.
  - Si la apertura automática está activa, dice a qué hora se abre sola.
  - Sin `caja.abrir`, dice "Pídele a quien maneja la caja que la abra".
  - **Animación de apertura:** el cajón se desliza, salen tres billetes, la pantalla de la registradora muestra el monto y luego aparece el turno.
- **Abierta:**
  - **Tarjetas:** base, ventas en efectivo, otros ingresos, retiros y **"Debe haber en caja"**.
  - Botones **Ingreso**, **Retiro** y **Cerrar turno**, según los permisos.
  - **Ingreso o retiro** (`MovimientoCajaModal`): monto, concepto con chips rápidos, y no deja retirar más de lo que hay.
  - **Movimientos del turno** (`TablaMovimientosCaja`): entradas en verde y salidas en rojo. Los de una venta enlazan a la venta, y los manuales se pueden **anular** con motivo.
  - La página se actualiza sola al volver a la pestaña (y con el botón de recargar), porque las ventas cambian el efectivo.
- **Cerrar turno** (`ArqueoModal`):
  - Se cuenta **por billetes y monedas** (`ContadorDinero`, con botones +/− grandes) o se **escribe el total**.
  - Arriba, fijo, se ven el esperado, el contado y la **diferencia en verde (sobra) o rojo (falta)** (`DiferenciaCaja`).
  - Antes de cerrar pide confirmar.
- **Por confirmar:**
  - Si el último turno está cerrado sin confirmar, aparece un aviso amarillo.
  - El administrador puede **Confirmar** o **Corregir conteo**.
  - Si el cierre fue **automático**, el aviso dice "falta el conteo" y el botón **Registrar conteo** abre el mismo modal. Al guardar, el turno queda confirmado.

### Historial (`/caja/historial`)
- **Cuadre** (`CuadreCaja`):
  - Se escoge día, mes o año con su fecha.
  - **Tarjetas:** turnos (y cuántos faltan por confirmar), ventas en efectivo, ingresos, retiros, sobrantes y faltantes. Debajo, la diferencia neta.
  - Para mes y año, una **gráfica de barras** (recharts) de ventas en efectivo por día o por mes.
  - La lista de turnos del periodo y **Exportar a Excel**.
- **Turnos:** todos los turnos con filtro por estado y fechas (`TablaTurnos`).

### Detalle del turno (`/caja/turnos/:id`)
- Quién abrió, cerró y confirmó (o "Sistema" si fue automático).
- Las tarjetas del turno y el arqueo: debía haber, se contó y la diferencia.
- El **conteo por billete**, las observaciones y todos los movimientos.

### Clientes
- **Listado:**
  - Búsqueda por nombre, documento o teléfono, y filtro (todos, con deuda, activos, inactivos).
  - Muestra cuánto **nos debe** cada cliente.
  - "Consumidor final" no aparece.
- **`ClienteModal`:** crear o editar. Si el documento ya existe, el error sale en su campo. Se reutilizará en el punto de venta para el registro rápido (`documentoInicial`).
- **Detalle:**
  - Contacto y tarjetas (compras, total comprado, nos debe).
  - Fecha de la última compra y cuentas por cobrar abiertas con semáforo.
  - Últimas compras. El enlace a cada venta funciona desde la entrega 2, cuando exista `/ventas/:id`.

### Inicio y menú
- **`CajaHoy`** en el inicio: abierta (efectivo esperado con contador animado y desde qué hora) o cerrada, y los turnos por confirmar.
- **Accesos rápidos:** "Caja" activo y "Clientes" nuevo.
- **Menú:** "Caja" sin "Pronto", y nuevos "Historial de caja" y "Clientes". "Caja" usa `excluir` para no marcarse en el historial.

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/caja/services/caja.service.js` | Estado, abrir, turnos, movimientos, cerrar, confirmar, cuadre y exportar |
| `modules/caja/components/` | `CajaCerrada`, `MovimientoCajaModal`, `ArqueoModal`, `DiferenciaCaja`, `TablaMovimientosCaja`, `TablaTurnos` y `CuadreCaja` |
| `modules/caja/pages/` | `CajaPage`, `HistorialCajaPage` y `TurnoDetallePage` |
| `modules/ventas/services/clientes.service.js` | Clientes y `TIPOS_DOCUMENTO` |
| `modules/ventas/components/ClienteModal/` | Crear y editar cliente |
| `modules/ventas/pages/` | `ClientesPage` y `ClienteDetallePage` |
| `components/ContadorDinero/` | Conteo por billetes y monedas (compartido) |
| `utils/dinero.js` | `DENOMINACIONES_COP` y `totalConteo` |
| `modules/dashboard/components/CajaHoy/` | Tarjeta del inicio |

## Cómo probarlo
1. Entra a **Caja** y ábrela (mira la animación).
2. Registra un ingreso y un retiro. Prueba retirar más de lo que hay y anula un movimiento.
3. **Cerrar turno:** cuenta con los botones + y mira la diferencia cambiar de color. Confirma el cierre.
4. Ve a **Confirmar** en el aviso amarillo, o a **Corregir conteo**.
5. **Historial y cuadre:** cambia entre día, mes y año, mira la gráfica, exporta el Excel y abre un turno.
6. **Clientes:** crea uno, intenta repetir el documento y abre su detalle.
7. Entra como vendedor: ve la caja sin botones, el historial da 403 y en clientes puede crear pero no editar.
