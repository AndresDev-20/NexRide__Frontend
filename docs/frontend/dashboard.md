# Frontend — Dashboard del inicio (Fase 9, rediseñado el 2026-12-09)

La pantalla de inicio es un dashboard con periodo escogible, indicadores con minigráficas,
gráficas y rankings, que se actualiza solo. Usa `GET /api/v1/dashboard?periodo=…`
(ver `Backend/docs/backend/dashboard.md`).

## Qué muestra (de arriba hacia abajo)
1. **Encabezado** (`EncabezadoInicio`):
   - Saludo, título "Inicio", fecha y si las cifras son de "Todo el negocio" o "Solo tus ventas".
   - Cuándo se actualizó (con botón para actualizar ya).
   - **Selector de periodo** (`SelectorPeriodo`): Hoy · Ayer · 7 días · 30 días · 12 meses, un **día** (calendario) o un **mes** (los últimos 24). La opción escogida tiene una píldora con el degradado de la marca que se desliza.
   - Botón **Nueva venta**.
2. **Indicadores** (`TarjetaKpi`). Cada uno trae contador animado, la flecha verde o roja con el **% contra el periodo anterior** y una **minigráfica** que se dibuja al entrar:
   - **Ventas totales** (y lo anulado), **Ventas registradas** (y lo fiado) y **Ticket promedio**.
   - **Ganancia**: descontados costo y gastos. Sin permiso de costos, en su lugar sale **Vendido fiado**.
   - **Cartera por cobrar** (lo que nos deben y lo vencido) y **Bajo mínimo** (agotados y por reponer). Estas dos son de este momento, no del periodo. Cuando hay algo vencido o agotado, la tarjeta se resalta y su ícono pulsa.
   - Los montos de 10 millones o más salen cortos ("$ 39,9 M"); el valor completo aparece al pasar el mouse.
3. **La operación de ahora** (`TarjetaOperacion`), cada una con enlace a su pantalla:
   - **Caja**: efectivo que debe haber, desde qué hora está abierta o los turnos por confirmar.
   - **Pedidos por cobrar**.
   - **Por pagar vencido** a proveedores.
   - **Gastos por pagar**.
4. **Ventas y ganancia** (`GraficaVentasGanancia`): área grande de ventas y utilidad bruta, por hora, día o mes según el periodo. Arriba resume lo vendido, la utilidad, el mejor momento y el promedio.
5. **Dona** (`DonaVentas`): ventas por **categoría** (5 + "Otras") o por **medio de pago**, con el total en el centro. Gira un poco al aparecer.
6. **Ventas por vendedor** (`RankingVendedores`, solo con todo el negocio) y **Productos más vendidos** (`TopProductos`). Son barras que se llenan, y cada producto lleva a su ficha.
7. **Últimas ventas** (`UltimasVentas`) y **Primeros pasos** (si falta configurar algo).
- **Sin el permiso `dashboard.ver`:** queda el encabezado (sin selector), los accesos rápidos y el estado del sistema.

## Comportamiento
- **Se actualiza solo cada minuto y al volver a la pestaña** (`useDashboard(filtro)`).
- **Al cambiar de periodo** se conservan los datos y se atenúan un poco hasta que llegan los nuevos. Las animaciones de entrada se repiten.
- **Animaciones:**
  - Las tarjetas entran en cascada, los números cuentan y el % aparece con un rebote.
  - Al pasar el mouse las tarjetas se elevan con un brillo de su color.
  - Las gráficas se dibujan y las barras se llenan.
  - Con `prefers-reduced-motion` todo esto se apaga.
- **Distribución:**
  - **Móvil:** una columna; el selector queda en dos filas.
  - **Tablet:** indicadores de a 3 y rankings lado a lado.
  - **Laptop:** gráfica grande con la dona al lado y la operación en una fila.
  - **Monitor:** los 6 indicadores en una sola fila.

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/dashboard/services/dashboard.service.js` | `obtenerDashboard(filtro)` |
| `modules/dashboard/hooks/useDashboard.js` | Carga por periodo, actualización cada minuto y al volver a la pestaña |
| `modules/dashboard/utils/periodo.js` | Opciones del selector, etiquetas de la gráfica, "vs. ayer a esta hora"… |
| `modules/dashboard/components/TableroDashboard/` | Arma todo el dashboard |
| `modules/dashboard/components/EncabezadoInicio`, `SelectorPeriodo` | Encabezado y selector de periodo |
| `modules/dashboard/components/TarjetaKpi`, `TarjetaOperacion` | Indicadores y tarjetas de la operación |
| `modules/dashboard/components/GraficaVentasGanancia`, `DonaVentas`, `RankingVendedores`, `TopProductos` | Gráficas y rankings |
| `modules/dashboard/components/UltimasVentas`, `PrimerosPasos`, `AccesosRapidos`, `EstadoSistema` | Se conservan |
| `components/GraficaArea` | Nuevo `formatoEtiqueta` para el título del tooltip |

**Componentes que se quitaron en el rediseño:** `Bienvenida`, `BarraDashboard`, `KpisDashboard`, `ResumenPeriodo`, `VentasPorHora`, `TendenciaVentas`, `MediosPago`, `RankingsDashboard`, `CajaHoy`, `UtilidadMes` y `PanelAlertas`. Ahora los reemplazan el encabezado, las tarjetas y las gráficas nuevas; las alertas están en la campana.

## Cómo probarlo
1. Entra al inicio: por defecto se ve **Hoy**, comparado con ayer a la misma hora.
2. Cambia a 7 días, 30 días y 12 meses: la gráfica pasa a días o meses y las tarjetas se recalculan.
3. Escoge un día en el calendario y un mes en la lista.
4. En la dona, cambia entre Categorías y Medios de pago.
5. Entra como vendedor: "Solo tus ventas", sin ganancia ni ranking de vendedores.
6. Prueba en el celular, la tablet y el tema claro.
