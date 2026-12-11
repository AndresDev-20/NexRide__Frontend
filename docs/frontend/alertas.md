# Alertas (la campana)

La campana de la barra superior avisa lo importante del negocio en cualquier pantalla: productos
agotados o por agotarse, cuentas vencidas, caja sin cerrar, etc. El backend decide qué alertas hay
(ver `Backend/docs/backend/alertas.md`) y cada usuario ve solo las de los módulos que su rol puede ver.

## Qué se ve

- **Campana** (junto al botón de tema):
  - Número con las alertas **sin leer** (naranja; rojo si hay críticas). Aparece con rebote cada vez que cambia.
  - Cuando llega una alerta nueva, la campana **se balancea**.
  - Mientras haya **críticas sin leer**, la campana se pone roja, salen **ondas** a su alrededor y se mueve un poquito cada 4 segundos.
- **Bandeja** (al tocar la campana):
  - Celular: hoja que sube desde abajo, con fondo oscuro. Tablet en adelante: ventana que baja de la campana.
  - Filtros: Todas · Críticas · Advertencias · Avisos, con su cantidad.
  - Cada alerta: ícono del módulo, título, mensaje, monto (si aplica) y punto de "sin leer". Las críticas sin leer laten.
  - Al tocarla lleva a su pantalla (el producto, la cuenta, la caja…) y queda leída. El botón ✓ la marca leída sin salir.
  - "Marcar todas como leídas", botón 🔔/🔕 para el sonido y "Actualizado hace…".
  - Estados: cargando (skeleton), error con "Reintentar" y vacío "Todo en orden" con un check que se dibuja.
  - Se cierra con Esc, con la X o tocando afuera.
- **Sonido** (generado por el navegador, sin archivos): "ding-dong" para advertencias, tres notas que suben (dos veces) para críticas y un toque suave para avisos. Al activar el sonido suena una vez de muestra.
  - Los navegadores no dejan sonar nada hasta que el usuario toca la página o una tecla por primera vez. Es normal.
- **Aviso emergente** (toast rojo) cuando aparece una alerta crítica nueva, con el botón "Ver".

## Cuándo se actualiza

- Cada 60 segundos, al volver a la pestaña y 1,5 segundos después de guardar cualquier cosa
  (venta, compra, ajuste, pago…). Para eso `api/axiosClient.js` emite el evento `nexride:datos-cambiaron`
  después de cada petición que no sea GET.
- La primera consulta al entrar solo "aprende" lo que ya había: no suena por lo viejo. Desde ahí,
  cualquier alerta con un id que no se había visto es nueva.

## Leídas y sonido

- Se guardan en el navegador (`localStorage`), por usuario: `nexride:alertas-leidas:<id>` y `nexride:alertas-sonido:<id>`.
- Cuando una alerta se resuelve sola (llegó mercancía, se pagó la cuenta) se borra de las leídas. Si el problema vuelve, vuelve a avisar.

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/alertas/services/alertas.service.js` | `obtenerAlertas()` → `GET /alertas` |
| `modules/alertas/hooks/useAlertas.js` | Consulta periódica, detección de nuevas, leídas, sonido, timbre y toasts |
| `modules/alertas/utils/sonido.js` | Las melodías (Web Audio) y `prepararSonido` |
| `modules/alertas/utils/estilos.js` | Ícono por módulo/tipo y nombres de los niveles |
| `modules/alertas/components/CampanaAlertas/` | La campana con su número, ondas y animaciones |
| `modules/alertas/components/BandejaAlertas/` | La bandeja (portal en `body`, porque la barra superior tiene `backdrop-filter`) |
| `layouts/DashboardLayout/Topbar.jsx` | Monta la campana |
| `components/Icon/iconos.jsx` | Íconos `bell` y `bell-off` |

## Cómo probarlo

1. Entra como administrador. Si hay productos agotados, la campana sale roja con ondas.
2. Abre la campana: revisa los filtros, toca una alerta (te lleva al producto) y vuelve: ya sale leída.
3. Toca la pantalla una vez (para habilitar el audio). Vende la última unidad de un producto: en unos 2 segundos
   la campana timbra, suena y sale el aviso "Producto agotado".
4. Silencia con 🔕, recarga y revisa que siga silenciado.
5. Entra como vendedor: no ve alertas de gastos ni de cuentas por pagar.
6. En celular la bandeja sube desde abajo; en tablet y computador baja desde la campana.
