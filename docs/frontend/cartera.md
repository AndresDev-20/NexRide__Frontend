# Frontend — Cartera (Fase 6)

Lo que nos deben los clientes por ventas a crédito: resumen, edades de la cartera, abonos con
recibo imprimible y estado de cuenta en PDF. Usa `/api/v1/cartera` (ver `Backend/docs/backend/cartera.md`).

## Pantallas

| Ruta | Página | Permiso | Qué hace |
|---|---|---|---|
| `/cartera` | `CarteraPage` | `cartera.ver` | Tarjetas, edades de cartera y listado por cliente o por venta |
| `/cartera/clientes/:id` | `EstadoCuentaPage` | `cartera.ver` | Estado de cuenta de un cliente: totales, edades, ventas con sus abonos, recibos y PDF |
| `/cartera/cuentas/:id` | `CuentaCobrarPage` | `cartera.ver` | Una venta a crédito: saldo, progreso y abonos |
| `/cartera/recibos` | `RecibosPage` | `cartera.ver` | Todos los recibos: búsqueda, estado, fechas; ver, imprimir y anular |

### Cartera (`/cartera`)
- **Tarjetas:**
  - Por cobrar, vencido y vence en 7 días: al tocarlas se filtra el listado.
  - Abonado hoy: lleva a los recibos de hoy.
- **Edades de la cartera:**
  - Una barra de colores, de verde (sin vencer) a rojo oscuro (más de 90 días), con el valor, las ventas y el % de cada rango.
  - Al tocar un rango se ven esas ventas; se quita con "Quitar filtro".
- **Por cliente** (vista principal):
  - Nombre, documento y cuántas ventas debe; lo vencido con los días de mora (el badge late); el próximo vencimiento y cuánto debe.
  - Botón **Abonar**, que hace el abono general.
  - Casilla "Solo con saldo vencido".
- **Por venta:**
  - Cliente y venta, semáforo con la fecha de vencimiento, barra de lo pagado y saldo de cuánto.
  - Botón **Abonar** a esa venta.
  - Filtros: abiertas, vencidas, por vencer, pagadas y todas.
- Se puede llegar filtrado: `/cartera?filtro=vencida` (lo usa el dashboard).

### Estado de cuenta (`/cartera/clientes/:id`)
- **"Nos debe"** en grande (o "Está a paz y salvo"), con la fecha de corte; tarjetas de vencido, por vencer y ventas abiertas.
- **Edades** de su cartera (solo si debe algo).
- **Ventas a crédito:**
  - Cada una en una tarjeta (roja si está vencida), con su semáforo y la barra de lo pagado.
  - Debajo, el abono inicial y cada abono: el número de recibo se puede tocar para verlo.
  - Botón "Abonar a esta".
  - La casilla "Incluir las pagadas" muestra también las ya pagadas.
- **Registrar abono:** el abono general, que se reparte solo.
- **Estado de cuenta PDF:** vista previa con los botones Imprimir y Descargar.
- **Últimos recibos**, con el enlace "Ver todos".

### Detalle de la cuenta (`/cartera/cuentas/:id`)
- Saldo, semáforo, vencimiento y plazo, total, abono inicial, vendedor y barra de progreso.
- Enlaces a la venta y al estado de cuenta.
- Tabla de abonos con su recibo, medio de pago, quién lo recibió y el saldo que dejó. Al tocar una fila se abre el recibo.

### Recibos (`/cartera/recibos`)
- Búsqueda por número, cliente o documento; estado (todos, activos, anulados) y rango de fechas.
- Los anulados salen tachados.
- Al tocar uno se abre el recibo.
- Se puede llegar filtrado: `?periodo=hoy` o `?clienteId=5`.

## Flujo de un abono
1. **AbonoModal:**
   - Valor (MoneyInput) con los botones rápidos "Todo" y "La mitad".
   - Medio de pago, con la referencia si el medio la exige, y notas.
   - **Abono general:** carga las ventas abiertas del cliente y muestra la **vista previa del reparto** ("Así se reparte"). Empieza por la que vence primero, igual que el backend (`utils/reparto.js`).
   - **Caja cerrada:** el efectivo no aparece en la lista y se muestra el aviso. Si está abierta, avisa que el efectivo entra a la caja.
   - Abajo se ve lo que queda debiendo. En el abono a una venta dice "la venta queda pagada"; en el general, "¡queda a paz y salvo!".
2. **Check animado** "¡Abono registrado!" con el número y el valor (1,3 s, como en el punto de venta).
3. **ReciboExitoso:**
   - Cuánto abonó y cuánto queda debiendo (en verde si quedó a paz y salvo).
   - Las ventas que recibieron el abono.
   - El recibo para ver, imprimir o descargar, en tirilla o carta.

Todo esto lo maneja el hook `useAbono` con el componente `FlujoAbono`. Así, cualquier pantalla abona con dos líneas:
```jsx
const abono = useAbono({ onRegistrado: recargar });
abono.abrir({ cliente: { id, nombre } }); // o abono.abrir({ cuenta })
<FlujoAbono abono={abono} />
```

## Anular un recibo
- En **ReciboDetalleModal**, el botón "Anular recibo" (con el permiso `cartera.anular_abono`) abre `AnularModal`.
- El aviso explica que el saldo vuelve a subir y, si fue en efectivo, que el dinero sale de la caja.
- Luego, el recibo muestra el bloque rojo con el motivo, quién lo anuló y cuándo, y el valor tachado.

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/cartera/services/cartera.service.js` | Todas las llamadas a `/cartera` (listados, abonos, recibos, PDF) |
| `modules/cartera/hooks/useAbono.js` | Flujo modal → check → recibo |
| `modules/cartera/utils/reparto.js` | Vista previa del abono general |
| `modules/cartera/utils/edades.js` | Rango de edad → filtro de fechas de vencimiento |
| `components/AbonoModal` | Registrar el abono |
| `components/FlujoAbono` | Junta el modal, el check y el recibo |
| `components/ReciboExitoso` | El recibo recién registrado |
| `components/ReciboAcciones` | Vista previa (tirilla o carta), imprimir y descargar |
| `components/ReciboDetalleModal` | Ver un recibo y anularlo |
| `components/EdadesCartera` | Barra y leyenda de edades (con o sin filtro) |
| `components/TablaRecibos` | Listado de recibos |
| `pages/CarteraPage`, `EstadoCuentaPage`, `CuentaCobrarPage`, `RecibosPage` | Las 4 pantallas |

**Se reutilizan** de compras: `SemaforoCuenta`, `ProgresoPago`, `AnularModal` y `useMetodosPago`. De los componentes compartidos: `PdfVista`, `CheckExito` y `StatCard`.

**Cambios pequeños en lo que ya existía:**
- **Menú:** "Cartera" ya no dice "pronto", y se agregó "Recibos de abono".
- **Router**, `api/endpoints.js` y `utils/permisos.js` (`CARTERA_ABONAR`, `CARTERA_ANULAR_ABONO`).
- **Ficha del cliente:** botones "Estado de cuenta" y "Abonar"; las cuentas abiertas llevan a su detalle.
- **Detalle de la venta:** enlace "Ver abonos en cartera".
- **Dashboard (Atención → Nos deben):** los contadores llevan a la cartera.
- **Caja:** el origen "Abono anulado" en los movimientos.
- **Configuración → Comprobantes:** prefijo y siguiente número del recibo, con su ejemplo.
- **`styles/variables.css`:** colores de las edades (`--edad-corriente`, `--edad-30`, `--edad-60`, `--edad-90`, `--edad-mas-90`).

## Cómo probarlo
1. Haz 2 o 3 ventas a crédito desde el punto de venta a un mismo cliente.
2. Entra a **Cartera**: toca las tarjetas y los rangos de edad, y cambia entre "Por cliente" y "Por venta".
3. Toca **Abonar** en el cliente, escribe un valor y mira cómo se reparte. Regístralo y prueba imprimir el recibo.
4. Abre el estado de cuenta del cliente: el PDF, "Incluir las pagadas" y el enlace al recibo.
5. En **Recibos de abono** abre un recibo y anúlalo: el saldo vuelve a subir.
6. Con la caja abierta, abona en efectivo y revisa que aparezca en los movimientos de la caja.
7. Prueba en celular: las tablas se vuelven tarjetas.

## Deudas manuales (2026-12-07)

Para prestarle a un cliente o cobrarle algo que no salió de una venta.

- **Botón "Agregar deuda"** en el detalle del cliente (`/clientes/:id`) y en su estado de cuenta (`/cartera/clientes/:id`). Lo ve quien tiene `cartera.agregar_deuda`; no sale para "Consumidor final" ni para clientes inactivos.
- **Formulario** (`cartera/components/AgregarDeudaModal`), en dos pasos:
  1. Monto, concepto (con sugerencias: préstamo en efectivo, repuesto fiado, servicio), plazo (15, 30 o 60 días u otra fecha), el interruptor **"El dinero salió de la caja"** y observaciones.
     - Con el interruptor activo muestra cuánto efectivo hay en la caja abierta. Si la caja está cerrada o no alcanza, no deja seguir.
  2. Resumen para confirmar: "Cliente quedará debiendo $ …", concepto, vencimiento y si toca la caja.
- La deuda sale en la cartera, el estado de cuenta, los recibos y el detalle del cliente como **"Deuda DEU-000001"** con su concepto (`cartera/utils/origenCuenta.js`).
- **Detalle de la cuenta** (`/cartera/cuentas/:id`): etiqueta "Deuda manual", concepto, quién la registró, si salió de la caja y las observaciones. Botón **"Anular deuda"** (con motivo) si tiene `cartera.anular_deuda` y no tiene abonos.
- En los movimientos de caja aparecen como "Préstamo a cliente" y "Préstamo anulado".
