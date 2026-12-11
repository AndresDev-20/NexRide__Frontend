# Frontend — Informes (Fase 8)

Centro de informes: una tarjeta por informe y un **solo visor** que muestra cualquiera de los 7.
Como el backend entrega todos con la misma forma (resumen, series y tablas), el visor no
necesita una pantalla por informe. Usa `/api/v1/informes` (ver `Backend/docs/backend/informes.md`).

## Pantallas

| Ruta | Página | Permiso | Qué hace |
|---|---|---|---|
| `/informes` | `InformesPage` | cualquiera de informes | Una tarjeta por cada informe que el rol puede ver |
| `/informes/:tipo` | `InformePage` | el del informe (lo revisa el backend) | Filtros, resumen, gráficas, tablas y descargas |

### Centro de informes
- **Tarjetas** de ventas, ganancias, productos, compras, cartera, caja y comparativos, cada una con su ícono, título y descripción.
- Entran en cascada y se elevan al pasar el mouse.
- Solo aparecen las que el rol puede ver, según el catálogo `GET /informes`.
- Si no tiene ninguna, la pantalla lo dice.

### Visor de un informe
- **Filtros** (`FiltrosInforme`):
  - Atajos de periodo: Hoy, Esta semana, Este mes, Mes anterior, Este año, u **Otro rango** (desde y hasta).
  - Agrupar: automático, por día, por mes o por año.
  - En productos y cartera, también cuántos trae cada lista.
  - **Comparativos** solo pide la fecha de referencia.
  - Los filtros quedan **en la URL** (`/informes/ventas?desde=2026-10-01&hasta=2026-10-31`), así el informe se puede recargar o compartir. Mientras llega el nuevo, el anterior se ve atenuado, sin parpadear.
- **Resumen** (`IndicadorInforme`):
  - Cada cifra con su contador animado.
  - Los negativos salen en rojo, y las variaciones de comparativos con su flecha verde o roja.
  - Sin dato, muestra "—".
- **Gráficas** (`GraficaInforme`), según el tipo de cada serie:
  - `barras` → `GraficaBarras` (una o varias series, con los negativos en rojo).
  - `linea` → `GraficaArea`.
  - `dona` → `GraficaDona` (las donas van de a dos).
  - Si todo está en 0: "Sin datos en este rango".
- **Tablas** (`TablaInforme`):
  - Cada columna con su formato: pesos, número, %, fecha o según la fila.
  - Los negativos en rojo y la fila de totales en negrita. En celular, la tabla se vuelve tarjetas.
- **Descargas** (con `informes.exportar`): **Excel**, **PDF** y **Ver PDF** (vista previa en un modal).

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/informes/services/informes.service.js` | Catálogo, informe en JSON, descarga y PDF para la vista previa |
| `modules/informes/utils/formatoInforme.js` | Formato de cada valor (igual que el PDF del backend) e íconos de cada informe |
| `modules/informes/utils/periodos.js` | Los atajos de fechas y cuál corresponde a un rango |
| `components/TarjetaInforme` | Tarjeta del centro de informes |
| `components/FiltrosInforme` | Filtros |
| `components/IndicadorInforme` | Una cifra del resumen |
| `components/GraficaInforme` | La gráfica que corresponde a cada serie |
| `components/TablaInforme` | Una tabla con formatos y totales |
| `pages/InformesPage`, `InformePage` | Las 2 pantallas |

## Cambios pequeños en lo que ya existía
- **`components/GraficaBarras`:**
  - Acepta `series` (varias barras lado a lado, con leyenda) y pinta en rojo los valores negativos, con la línea del cero.
  - El dashboard la sigue usando igual (`clave`, `resaltarUltimo`).
- **Menú:** "Informes" ya no dice "pronto". Aparece con **cualquier** permiso de informes (`PERMISOS_INFORMES` en `utils/permisos.js`), no solo con el de ventas.
- **Router** y `api/endpoints.js`.

## Cómo probarlo
1. Haz algunas ventas, registra un gasto y una compra.
2. Entra a **Informes → Ganancias**: revisa las cifras, la gráfica de utilidad (los días en pérdida salen en rojo) y la tabla por día.
3. Cambia a "Mes anterior" y a "Otro rango". Mira que la URL cambia; copia el enlace y ábrelo en otra pestaña.
4. En **Comparativos**, mira la gráfica de este año contra el anterior.
5. Descarga el Excel y el PDF, y abre "Ver PDF".
6. Entra con un rol que solo tenga `informes.ventas`: solo ve esa tarjeta y no tiene botones de descarga.
