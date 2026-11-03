# Frontend — Dashboard del inicio (adelanto de la Fase 9)

La pantalla de inicio es ahora un dashboard con indicadores, gráficas y alertas, que se
actualiza solo. Usa `GET /api/v1/dashboard` (ver `Backend/docs/backend/dashboard.md`).

## Qué muestra
1. **Bienvenida** (saludo, fecha, reloj y logo) y **barra**:
   - "Todo el negocio" o "Tus ventas", según el permiso.
   - Cuándo se actualizó (con el botón para actualizar ya).
   - El botón grande **Nueva venta**.
2. **4 indicadores** (`KpisDashboard`), con contador animado y la flecha verde o roja del **% frente a ayer a la misma hora**: vendido hoy, ventas, ticket promedio y utilidad. Sin permiso de costos, la utilidad se cambia por el efectivo en caja (o por lo vendido ayer si la caja está cerrada).
3. **Ventas por hora** (`VentasPorHora`):
   - Hoy como área con degradado y ayer como línea punteada.
   - Muestra solo el rango útil: desde las 7 a. m. o la primera venta, hasta las 7 p. m. o la última venta / la hora actual.
4. **Tendencia** (`TendenciaVentas`): barras de 7 o 30 días con el total del periodo. Hoy va resaltado en cian.
5. **Medios de pago** (`MediosPago`): dona con lo recibido hoy en el centro y la leyenda con valores y porcentajes.
6. **Lo más vendido** (top 5 de la semana, con enlace al producto) y **Vendedores de hoy** (solo con todo el negocio) en `RankingsDashboard`, con barras que se llenan.
7. **Columna lateral:**
   - **Caja** (`CajaHoy`).
   - **Atención** (`PanelAlertas`): agotados y stock bajo, pagos a proveedores vencidos o por vencer, y lo que nos deben. Si todo está bien, dice "Todo bien".
   - **Accesos rápidos** en versión **compacta** (íconos en cuadrícula).
   - Primeros pasos y estado del sistema.
- **Sin el permiso `dashboard.ver`:** queda el inicio simple (accesos rápidos y estado del sistema).

## Comportamiento
- **Se actualiza solo cada minuto y al volver a la pestaña** (`useDashboard`). Mientras actualiza conserva los datos (no parpadea); el ícono de actualizar gira.
- **Estados vacíos:** sin ventas, cada gráfica muestra su mensaje ("Aún no hay ventas hoy" con el botón al punto de venta, "Sin pagos hoy"…).
- **Animaciones:**
  - Las tarjetas entran en cascada y los números cuentan.
  - Las gráficas se dibujan al cargar y el total de la dona aparece con un rebote.
  - Las barras del ranking se llenan una tras otra.
  - Con `prefers-reduced-motion`, las gráficas no animan.
- **Distribución:**
  - **Móvil:** una columna, con los indicadores 2 × 2 y el número un poco más pequeño para que los millones quepan.
  - **Tablet:** tendencia y dona lado a lado; la columna lateral pasa abajo en 2 columnas.
  - **Laptop y monitor:** gráficas a la izquierda y columna lateral fija a la derecha.
- **Temas:** los colores salen de `--chart-1` a `--chart-6` (`styles/variables.css`) y de los colores del tema, así que se ven bien en claro y oscuro.

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/dashboard/services/dashboard.service.js` | `obtenerDashboard()` |
| `modules/dashboard/hooks/useDashboard.js` | Carga, actualización cada minuto y al volver a la pestaña |
| `modules/dashboard/components/TableroDashboard/` | Arma todo el dashboard (cuadrícula) |
| `modules/dashboard/components/` | `BarraDashboard`, `KpisDashboard`, `VentasPorHora`, `TendenciaVentas`, `MediosPago`, `RankingsDashboard`, `PanelAlertas` y `CajaHoy` (ahora recibe los datos del dashboard) |
| `components/GraficaArea`, `GraficaBarras`, `GraficaDona`, `RankingBarras` | Gráficas compartidas (servirán para Informes) |
| `utils/graficas.js` | Colores, estilo del tooltip y de los ejes, `pesosCortos` (1,3 M; 45 k) |
| `components/StatCard` | Ya traía la flecha de tendencia; se usa para los indicadores (no hizo falta un componente nuevo) |

**Componentes que se quitaron** porque el dashboard los reemplaza:
- `VentasHoy`: ahora son los indicadores.
- `AlertasStock` y `AlertasCuentasPagar`: ahora están en `PanelAlertas`.

## Cómo probarlo
1. Haz algunas ventas en el punto de venta y vuelve al inicio: los indicadores, la gráfica por hora, la dona y lo más vendido se llenan.
2. Cambia la tendencia entre 7 y 30 días.
3. Pasa el mouse por las gráficas (tooltip con pesos).
4. Espera un minuto o cambia de pestaña y vuelve: se actualiza solo.
5. Entra como vendedor: "Tus ventas", sin utilidad ni ranking de vendedores.
6. Cambia a tema claro y prueba en el celular.
