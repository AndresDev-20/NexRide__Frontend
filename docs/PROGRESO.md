# NexRide Frontend — Progreso

| Fase | Estado |
|---|---|
| 0 — Fundamentos | ✅ 2026-11-02 |
| 1 — Autenticación y Administración | ✅ 2026-11-02 |
| 2 — Configuración del negocio | ✅ 2026-11-02 |
| 3 — Inventario | ✅ 2026-11-02 |
| 4 — Compras y cuentas por pagar | ✅ 2026-11-02 |
| 5 — Caja y ventas | ✅ 2026-11-02 |
| 6 — Cartera | ✅ 2026-11-11 |
| 7 — Gastos | ✅ 2026-11-11 |
| 8 — Informes | ✅ 2026-11-11 |
| 9 — Dashboard | ✅ 2026-11-11 |
| 10 — Pulido | ✅ 2026-11-11 (el despliegue lo hace el dueño del proyecto) |

---

## SaaS multiempresa — Fase 6: despliegue preparado (2026-12-11) ✅

- `netlify.toml`: build, proxy de `/api` y `/uploads` a `https://nexride-api.nexoondev.io`, rutas de React, cabeceras de seguridad (la cámara queda permitida para el lector de códigos) y caché de `/assets`.
- Sin `VITE_API_URL` la app usa `/api/v1` del mismo sitio (Netlify lo reenvía). En desarrollo no cambia nada.
- Guía completa: `Backend/docs/DESPLIEGUE.md`.

---

## SaaS multiempresa — Fase 4: planes y límites + rediseño del panel (2026-12-10) ✅

Detalle en `docs/frontend/plataforma.md`.
- **Panel con menú lateral oscuro** (como NexMarket): General → Inicio; Nexoon → Almacenes, Servidor, Planes y Soporte. En celular es un cajón.
- **Inicio sin ventas:** almacenes activos y suspendidos, usuarios, disco/RAM/procesador del servidor, los que más espacio ocupan, almacenes por plan, sin actividad, ingresos fallidos y soporte abierto.
- **Almacenes:** columnas Almacén (nombre y NIT), Plan, Uso ("2/3 usu. · 1/1 cajas · 140/1.000 prod. · 3,9 MB"), Estado y menú ⋯ (Ver detalle, Entrar en modo soporte, Suspender/Reactivar).
- **Detalle de un almacén:** barras de uso contra los límites del plan y espacio en el servidor (sin ventas).
- **Servidor:** disco, RAM, procesador, encendido, dona de qué ocupa el disco, gráfica de crecimiento, días para llenarse y tabla de espacio por almacén. Botón "Medir ahora".
- **Planes:** tarjetas con límites, módulos y cuántos almacenes lo usan; crear y editar.
- **En el almacén:** aviso "Usas X de Y usuarios/productos de tu plan" (amarillo al 75 %, rojo en el tope, y el botón Nuevo se bloquea) y pantalla "Tu plan no incluye Cartera" en vez de "Sin permiso" cuando es por el plan.
- Componentes nuevos: `BarraUso`, `AvisoPlan`; hook `useLimitePlan`; utilidad `formatoBytes`.

---

## SaaS multiempresa — Fase 5: panel de Nexoon (2026-12-10) ✅

Detalle en `docs/frontend/plataforma.md`.
- **Panel de Nexoon** (`/plataforma`, solo el superadmin): Tablero con cifras y gráfica de toda la plataforma, Almacenes (lista, crear, detalle con editar, plan, suspender/reactivar, restablecer contraseña) y Soporte (historial).
- La contraseña temporal de un almacén nuevo o restablecida se ve **una sola vez**, con botón Copiar.
- **Modo soporte:** el superadmin ve el almacén normal con un banner fijo arriba (almacén, motivo, cuenta regresiva y Salir). Al vencer vuelve solo al panel; al recargar la página sigue en soporte.
- Se quitó la pantalla de bienvenida `PanelNexoonPage` (la reemplaza el panel).
- **Verificado:** `eslint` y `vite build` sin errores. **Probado en el navegador:** tablero, almacenes, detalle, entrar en soporte, recargar, celular y salir.

## SaaS multiempresa — Fase 3 (2026-12-10)

Nada cambia en el frontend: el aislamiento por empresa es todo del backend.

## SaaS multiempresa — Fase 2: sesión y selector de empresa (2026-12-10) ✅

Detalle en `docs/frontend/auth.md`.
- **Sesión:** el access token vive en memoria. axios renueva la sesión en silencio con la cookie httpOnly y repite la petición; al recargar la página se pide un token nuevo.
- **Selector de empresa** en la barra superior (solo con dos o más empresas). El nombre y el logo del sidebar son los de la empresa actual, y el carrito del POS se guarda por empresa.
- **Contraseña temporal:** pantalla obligatoria "Crea tu contraseña".
- **Superadmin:** pantalla "Panel Nexoon", por ahora la bienvenida; las secciones llegan en la Fase 5.
- **Mi perfil → Sesiones:** "Cerrar sesión en todos los equipos", con confirmación.
- **Login:** con la marca NexRide (sin el nombre de una empresa).
- **Verificado:** `eslint` y `vite build` sin errores.
- **Probado en el navegador (2026-12-10):** login, recarga sin perder la sesión, renovación silenciosa, contraseña temporal, cerrar sesión y Panel Nexoon (escritorio y celular). El selector de empresa no se vio porque había una sola empresa.

---

## Conteos de inventario (2026-12-09)

- **Inventario → Conteos** (`docs/frontend/conteos.md`): lista de conteos y pantalla de contar.
  - Lector grande, con dos modos: escribir la cantidad o que cada escaneo sume 1.
  - Teclado en pantalla para tablet, barra de avance y lista con filtros (sin contar, contados, con diferencia).
  - Hoja de Excel para contar en papel.
  - Aplicar con confirmación y check animado.
- El campo de contar (`BuscadorConteo`) sirve con el lector y para buscar por nombre, referencia (SKU) o código: los productos van saliendo mientras se escribe.
- Componentes nuevos: `NuevoConteoModal`, `ConteoProgreso`, `ConteoCaptura`, `TecladoNumerico` y `SubirConteoModal`. Ícono nuevo: `clipboard-check`.

---

## Importar productos: textos y espera (2026-12-09)

- En `ImportarPage` el paso 1 describe la plantilla nueva (instrucciones, hoja vacía, ejemplos y listas). El resultado avisa cuántos productos recibieron una referencia automática `NR-…`.
- `importarProductos` ahora espera hasta 5 minutos (antes 2).

---

## Rediseño del inicio (2026-12-09)

- Dashboard nuevo con selector de periodo (hoy, ayer, 7 y 30 días, 12 meses, un día o un mes), 6 indicadores con % y minigráfica, operación del momento, gráfica de ventas y ganancia, dona por categoría o medio de pago y rankings (`frontend/dashboard.md`).

---

## Rediseño del detalle de venta (2026-12-07)

- `/ventas/:id` con encabezado destacado (total animado y datos en tarjetas), resumen estilo recibo, pagos con íconos y cuenta por cobrar con barra de progreso (`frontend/ventas.md`).

---

## Deudas manuales de clientes (2026-12-07)

- Botón **"Agregar deuda"** en el detalle del cliente y en su estado de cuenta, con formulario en dos pasos y opción "el dinero salió de la caja" (`frontend/cartera.md`).
- Cartera, estado de cuenta, recibos y detalle del cliente muestran las deudas como "Deuda DEU-000001" con su concepto.
- Detalle de la cuenta: datos de la deuda y botón **"Anular deuda"** (sin abonos).

---

## Cantidades por caja en el punto de venta (2026-12-07)

- **Carrito:** junto a la cantidad dice en qué va ("cajas = 2.000 und") y debajo cuánto hay disponible en esa forma: "19 cajas + 97 sueltas (1.997 und)". El botón + se detiene en el máximo.
- **Si no alcanza:** "No alcanza: llevas 99 cajas y solo alcanzan 19 cajas (hay 1.997 und = 19 cajas + 97 sueltas)" con el botón **"Dejar 19 cajas"**.
- **Buscador:** el stock sale en unidades y en cajas completas, y cada botón de caja dice cuántas cajas hay disponibles.
- **Cobrar pedido:** el aviso de stock también muestra las cajas.
- **Arreglo:** después de cobrar en el punto de venta salía "Venta undefined", total $ 0 y "No se pudo cargar la información". `PosPage` usaba la respuesta de `registrarVenta` (`{ venta, mensaje }`) como si fuera la venta. La venta sí se guardaba; solo fallaba la ventana del comprobante.
- Ayudantes nuevos en `inventario/utils/presentaciones.js`: `nombreDe`, `cantidadDe` y `desgloseStock` con una caja específica.

---

## Centro de alertas (2026-12-07)

- **Campana en la barra superior** (`frontend/alertas.md`): número de alertas sin leer, se balancea cuando llega algo nuevo y lanza ondas rojas si hay críticas.
- **Bandeja** con filtros por nivel, ir a la pantalla de cada alerta, marcar leída o todas, y estados de carga, error y "Todo en orden".
- **Sonido** generado por el navegador (sin archivos), con botón para silenciar. Aviso rojo para las críticas nuevas.
- Se actualiza cada minuto y justo después de guardar algo (evento `nexride:datos-cambiaron` en `axiosClient.js`).

---

## Menú lateral en grupos desplegables (2026-12-07)

- El menú pasó de 7 secciones con todos sus ítems visibles a **grupos que se abren y cierran**: Inicio, Ventas, Caja, Inventario, Compras, Cartera y financieras, Gastos, Informes y Administración (Usuarios, Roles, Auditoría, Configuración). No se quitó ninguna opción.
- Acordeón: se abre un grupo a la vez y el de la página actual se abre solo. Los pendientes de un grupo cerrado se ven en su encabezado.
- Sidebar colapsado: ventanita flotante con las opciones del grupo.
- Al pasar de una sección a otra la pantalla siempre arranca arriba (`DashboardLayout.jsx`).
- Animaciones: flecha que gira, guía que se dibuja, opciones en cascada, punto activo que brilla. Respeta `prefers-reduced-motion`.
- Archivos: `layouts/DashboardLayout/menu.js`, `Sidebar.jsx`, `SidebarGrupo.jsx` (nuevo), `SidebarEnlace.jsx` (nuevo), `Sidebar.css`.

---

## Comprobante de venta con datos legales (2026-12-07)

- **Configuración → Negocio:** campos nuevos "Propietario o razón social", "Régimen de IVA" (no responsable o responsable) y "Página web". Salen en el comprobante.
- **Configuración → Comprobantes:** "Leyendas legales" (una por renglón; vienen con las 3 de siempre) y el aviso explica qué lleva el comprobante.
- El diseño del comprobante (tirilla y carta) se hizo en el backend: ver `Backend/docs/backend/ventas.md`.

---

## Financieras y pedidos a caja (2026-12-07)

**Hecho**
- **Financieras** (`frontend/financieras.md`): pantallas de financieras y de cobros, y el tipo "Financiera" en el cobro del punto de venta (recargo, cuota inicial, cuotas y fechas). Detalle de venta, listado, venta exitosa y menú.
- **Pedidos a caja** (`frontend/pedidos.md`): "Enviar a caja" en el punto de venta, cola de pedidos que se actualiza sola, cobro del pedido en el punto de venta, contador en el menú y switch en Configuración → Caja.
- **Punto de venta rediseñado:** el cobro ya no es una ventana; está siempre a la vista (`PanelCobro`, que reemplaza a `CobroModal`). Ver el segundo rediseño abajo. Con pedidos activos, el vendedor solo ve "Enviar a caja".
- **Punto de venta, segundo rediseño** (según el diseño de referencia que se pidió): encabezado "Vender", tarjeta de caja y vendedor, tarjeta "Buscar o escanear" (fija en computador) y tarjeta "Venta" con productos, cliente, total, pago con medio y valor, otro medio de pago, notas, Cancelar venta y Cobrar.
- **Pedidos a caja en pantallas propias:** "Pedido a caja" (vendedor: productos, cliente, descuento solo con permiso y "Enviar pedido"), "Cobrar pedidos" (cajero: cola y cobro con el cliente ya seleccionado, de contado, crédito o financiera) y alerta de pedido nuevo en cualquier pantalla. El punto de venta vuelve a ser solo para vender. Piezas compartidas: `DisposicionVenta`, `TarjetaVenta`, `CarritoLineas`, `TotalVenta`, `CajaVendedor`, `useEstadoCaja`. Los toasts aceptan un botón (`accion`).
- **Cobrar pedidos en tarjetas:** cada pedido es una tarjeta (vendedor, cliente, productos, nota, total) con **Rechazar** y **Cobrar**; Cobrar abre una ventana flotante con todo el cobro (contado, crédito, financiera, cliente del pedido o uno nuevo). Resumen con contadores animados, tarjetas en cascada y salida animada. Los modales anidados cierran con Esc de a uno.
- `useListado` suma `refrescar()` (recarga sin skeleton) y `utils/fechas` suma `haceCuanto()`.
- `npm run lint` sin errores y `npm run build` compila.

**Pendiente**
- Revisión en el navegador (móvil, tablet, laptop y monitor; claro y oscuro).

---

## Crear productos desde la compra (2026-12-04) ✅

**Hecho**
- **Nueva compra:** botón **Nuevo producto** que abre un formulario rápido (`ProductoRapidoModal`). El producto se crea en el inventario y queda agregado a la compra, sin ir antes a Inventario.
  - Pide lo necesario: nombre, referencia, código (o se genera), categoría, marca, ubicación, stock mínimo, por unidad o en caja, y precio de venta. El stock entra con la compra.
  - "Costo en esta compra" opcional: llena el costo de la línea y muestra en vivo la ganancia y el margen.
- **Atajos:** escanear un código que no existe ofrece "Crear producto con este código"; una búsqueda sin resultados ofrece "Crear «texto»".
- **Lápiz en cada línea** para corregir el producto (nombre, referencia, precio de venta…) sin salir de la compra.
- `Autocomplete` (`renderVacio`) y `LectorCodigo` (`accionError`) aceptan una acción cuando no encuentran nada.
- Revisado en 1280 y 375 px con un usuario y productos de prueba, que después se borraron. Lint y build sin errores.
- Documentación: `frontend/compras.md` y `frontend/fundamentos.md`.

---

## Auditoría (2026-12-04) ✅

**Hecho**
- **Pantalla `/administracion/auditoria`** (menú Administración → Auditoría):
  - Tarjetas animadas que filtran al tocarlas: acciones de hoy, usuarios activos, delicadas e ingresos fallidos.
  - Gráficas de 30 días: actividad por día, por módulo y quién hace más.
  - Línea de tiempo por día con colores por tipo de acción, iniciales, frase, hora, módulo y la marca "Delicada".
  - Filtros guardados en la URL y exportar a Excel.
- **Panel de detalle** que entra por la derecha (hoja en móvil): quién, cuándo, IP, dispositivo, el registro con su enlace, el antes tachado en rojo → el después en verde y el JSON plegado.
- **Botón "Historial"** en el detalle de venta, compra y producto: abre la auditoría de ese registro.
- Color nuevo `--color-security` (morado) para claro y oscuro.
- Revisado en 375, 768, 1024 y 1440 px, en tema claro y oscuro, con un usuario de prueba que después se borró. Lint y build sin errores.
- Documentación: `frontend/auditoria.md` y `GUIA_CSS.md`.

---

## Cajas y paquetes (2026-12-04) ✅

**Hecho**
- **Formulario de producto:**
  - "¿Cómo lo compras al proveedor?": por unidad o en caja.
  - Editor de cajas con su margen en vivo y el costo de la caja.
  - "También se vende suelto".
  - Stock inicial en cajas + sueltas.
- **Detalle y listado:** "2 cajas + 5 sueltas" y la tarjeta "Cajas y paquetes".
- **Punto de venta:** botones Suelta / Caja en el buscador y el lector reconoce el código de la caja. "Vender como" en cada línea. El stock se cuenta en unidades entre todas las líneas.
- **Nueva compra:** "Llegó por" Unidad / Caja. La cantidad va en cajas, el costo es el de la caja y se ve "Entran N unidades a $ X". Los campos se acomodan con `@container`.
- **Detalles de venta y compra:** la cantidad en cajas con "Caja x 20 = 20 und".
- **Etiquetas:** etiqueta de la caja con su código y su precio.
- Revisado en 375, 768 y 1024 px con un producto de prueba, que después se borró. Lint y build sin errores.
- Documentación: `frontend/inventario.md`, `frontend/ventas.md`, `frontend/compras.md` y `GUIA_CSS.md` (container queries).

---

## Fase 10: pulido (2026-11-11) ✅

**Hecho**
- **Revisión de todas las pantallas** (30 rutas) en celular (375), tablet (768), laptop (1024) y monitor (1440), midiendo con un script si algo se desbordaba.
- **`Table`:** dos opciones nuevas.
  - `soloMonitor` en una columna: se esconde en tablet y laptop y aparece desde 1440 px.
  - `compacta`: menos espacio entre celdas, para tablas con muchas columnas.
  - En tablet y laptop el espacio de las celdas bajó a `--space-3` y los encabezados pueden ir en dos renglones.
- **Columnas que solo salen en monitor:** el correo en Usuarios, el usuario y el costo en el kárdex, y el código de barras y el margen en Productos. El detalle de compra usa la tabla compacta.
- **Caja:** a 1024 px las 5 tarjetas partían los montos en dos renglones. Ahora van 4 arriba y "Debe haber en caja" abajo, y las 5 en una fila solo desde 1440 px.
- **Accesibilidad:** ningún botón sin nombre ni campo sin etiqueta.
- `docs/SOLUCION_DE_PROBLEMAS.md` nuevo.

**Verificado**
- Las 30 pantallas sin desborde en los 4 tamaños.
- **Calidad:** lint y build sin errores; `npm audit` sin avisos.

## Fase 9: dashboard completo (2026-11-11) ✅

**Hecho**
- **`ResumenPeriodo`:** "Vendido este mes" y "Vendido este año", con contador, la flecha contra el mismo tramo anterior, el número de ventas y el ticket.
- **`UtilidadMes`:** la cuenta ventas − costo − gastos = utilidad neta y el margen, en rojo si hay pérdida, con el enlace al informe. Solo aparece con permiso.
- **`UltimasVentas`:** las 8 más recientes, con su enlace al detalle; las anuladas, tachadas.
- **Accesos rápidos:** Cartera, Gastos e Informes, y "Abrir caja" cuando está cerrada. Se quitaron las insignias "Pronto" y su CSS.
- `docs/frontend/dashboard.md` actualizado.

**Verificado contra el backend real** (8 ventas, 2 gastos y una compra QA; al final se borraron **solo esos registros**)
- **Cifras:** mes y año $ 1.251.000 con 8 ventas. La utilidad del mes ($ 1.251.000 − $ 744.000 − $ 485.000 = $ 22.000, margen de 1,8 %) es igual al informe de ganancias.
- **Últimas ventas:** las 8, de la más reciente a la más vieja; la de hoy solo con la hora.
- **Accesos:** "Abrir caja" con la caja cerrada.
- **Tamaños y temas:**
  - Monitor (1440) con capturas en tema oscuro y claro.
  - Tablet (768) y celular (375) sin desborde; las cifras caben en un renglón.
  - De paso se revisó en tema claro el visor de informes, que había quedado pendiente en la Fase 8.
- **Calidad:** lint y build sin errores.

## Fase 8: informes (2026-11-11) ✅

**Hecho**
- **Centro de informes** (`/informes`): tarjetas de los informes que el rol puede ver.
- **Visor único** (`/informes/:tipo`) para los 7 informes:
  - Filtros con atajos de periodo (guardados en la URL), resumen con contadores y gráficas según el tipo de cada serie.
  - Tablas con formatos y totales.
  - Excel, PDF y vista previa del PDF.
- **`GraficaBarras`:** varias series lado a lado y los negativos en rojo, sin cambiar el dashboard.
- **Menú:** "Informes" aparece con cualquier permiso de informes (`PERMISOS_INFORMES`).
- `docs/frontend/informes.md`.

**Verificado contra el backend real.** Se usaron un usuario, 8 ventas repartidas entre el 1 y el 11 de noviembre, 2 gastos y una compra temporales. Al final se borraron **solo esos registros**.
- **Centro de informes:** las 7 tarjetas.
- **Ganancias:**
  - Las cifras coinciden con el backend (ventas $ 1.251.000, utilidad neta $ 22.000, margen 1,8 %).
  - En la gráfica de utilidad, los días en pérdida salen en rojo con la línea del cero. La gráfica de líneas, la dona de gastos y la tabla por día con la pérdida en rojo.
- **Filtros:** "Mes anterior" cambió la URL a `?desde=2026-10-01&hasta=2026-10-31` y el rango mostrado.
- **Comparativos:** gráfica de 2026 contra 2025 con dos series y su leyenda, 8 indicadores (las variaciones sin datos salen "—") y las 2 tablas.
- **Descargas:** Excel y PDF responden con su nombre de archivo y su tipo.
- **Celular (375):** sin desborde, tablas como tarjetas y cifras de a dos.
- **Calidad:** lint y build sin errores.

**Notas**
- Con la ventana minimizada, el panel de vista previa no dibuja y los contadores animados se quedan en 0 (el navegador pausa la animación). No es un error: con la ventana visible las cifras se ven bien, como se vio en ganancias.
- El **tema claro** no se pudo revisar con captura por lo mismo. Los componentes nuevos solo usan variables de color del tema.

## Fase 7: gastos (2026-11-11) ✅

**Hecho**
- **3 pantallas** en `modules/gastos`:
  - **Gastos:** aviso de vencimientos, tarjetas que filtran, vista de lista o **calendario de vencimientos**, y dona por categoría del mes o del año.
  - **Detalle:** pago, anulación, repetición mensual con los meses que generó, y las acciones según el estado.
  - **Categorías.**
- **Registrar y pagar:**
  - Registrar con "Se repite cada mes" y "Ya está pagado".
  - Pagar con "Sale de la caja": muestra lo que queda en caja y se desactiva si está cerrada.
  - Check animado al pagar.
- **Calendario hecho con CSS grid**, sin librerías. En celular pasa a ser una lista por día.
- **Cambios pequeños en lo que ya existía:**
  - Menú, router, permisos y endpoints, y `utils/fechas.js` (`sumarDias`, `finDeMes`).
  - Bloque "Gastos" en la alerta del dashboard.
  - En la caja, los orígenes "Gasto" y "Gasto anulado" con su enlace.
  - En el backend, los filtros `venceDesde` y `venceHasta`.
- `docs/frontend/gastos.md`.

**Verificado contra el backend real.** Se usaron un usuario, 7 gastos (un arriendo recurrente desde septiembre, con 2 copias generadas por el job) y un turno de caja temporales. Al final se borraron **solo esos registros**.
- **Cifras:** las tarjetas cuadran ($ 4.965.000 por pagar, 4 vencidos) y el aviso muestra los vencidos con su mes.
- **Calendario:** noviembre empieza en domingo, hoy va resaltado y el total del mes es $ 3.765.000.
- **Dona:** Nómina 48 % y Arriendo 40 %; lo pagado y lo pendiente están separados.
- **Pago con la caja cerrada:** "Sale de la caja" queda desactivada y el detalle dice "No salió de la caja".
- **Pago desde la caja:** con la caja abierta, el registro "ya pagado" mostró "quedan $ 282.000". La caja bajó a $ 282.000 con el enlace al gasto, y al anular volvió a $ 300.000.
- **Detalle del recurrente:** se ven los meses que generó.
- **Tamaños y temas:** celular (375), tablet (768), laptop (1024), sin desborde horizontal, en tema claro y oscuro. Dashboard con el bloque de gastos.
- **Calidad:** `npm run lint` sin errores, build bien; backend con 137 pruebas.

**Corregido durante la verificación**
- Las copias de un recurrente se llamaban igual y no se sabía de qué mes eran: la lista y el aviso muestran el mes ("Arriendo · Octubre 2026").
- El listado se pedía con un parámetro de más (`version`); ahora se recarga con `recargar()`.
- La clase `form-stack` del modal de categorías no existía: ahora el modal tiene su propio bloque BEM.

## Fase 6: cartera (2026-11-11) ✅

**Hecho**
- **4 pantallas** en `modules/cartera`:
  - **Cartera:** tarjetas que filtran, barra de edades que se puede tocar, y vistas "Por cliente" y "Por venta".
  - **Estado de cuenta** del cliente, con el PDF para ver, imprimir o descargar.
  - **Detalle de la cuenta.**
  - **Recibos de abono.**
- **Flujo de abono:**
  - El modal tiene botones rápidos y, en el abono general, la vista previa del reparto. Si la caja está cerrada, no deja escoger efectivo.
  - Después vienen el check animado y el recibo listo para imprimir (tirilla o carta).
  - Lo reutilizan 4 pantallas con `useAbono` y `FlujoAbono`.
- **Anular un recibo** con su motivo; el recibo anulado queda en rojo y tachado.
- **Cambios pequeños en lo que ya existía:**
  - Menú, router, permisos y endpoints.
  - Ficha del cliente (Estado de cuenta, Abonar) y detalle de la venta (enlace a cartera).
  - Dashboard (los contadores de "Nos deben" llevan a la cartera) y caja (origen "Abono anulado").
  - Configuración → Comprobantes (numeración del recibo) y colores de las edades en `variables.css`.
- `docs/frontend/cartera.md`.

**Verificado contra el backend real.** Se usaron un usuario, 2 clientes, un producto y 5 ventas a crédito temporales, con vencimientos de 100, 45 y 12 días y por vencer. Al final se borraron **solo esos registros** y los consecutivos volvieron a 1.
- Las cifras de las tarjetas, las edades y la cartera por cliente cuadran con los datos.
- **Abono general de $ 250.000:** la vista previa y el recibo coinciden. Pagó primero la venta vencida y abonó $ 65.000 a la otra.
- **Abono a una venta** con el botón "Todo": la venta quedó pagada y el cliente siguió debiendo el resto.
- **Anulación** desde el estado de cuenta: el saldo volvió a subir.
- **Filtros:** el filtro por edad ("Más de 90 días"), "Incluir las pagadas" y la configuración del recibo.
- **Tamaños:** celular (375), tablet (768), laptop (1024) y monitor (1440), sin desborde horizontal, en tema claro y oscuro.
- **Calidad:** `npm run lint` y build sin errores.

**Corregido durante la verificación**
- **Laptop (1024):**
  - Las 4 tarjetas de la cartera se salían de la pantalla: ahora van 2 × 2 hasta monitor.
  - En el estado de cuenta, "$ 120.000" se partía en dos renglones: el resumen se acomoda en dos filas hasta monitor.
- **Tablet (768):** la tabla "Por venta" no cabía. "Vence" y "Estado" quedaron en una sola columna, y el total va debajo del saldo.
- **Por cliente:** el número de ventas pasó a la línea pequeña del nombre, para que el botón "Abonar" se vea completo.
- **Edades:** el "%" quedaba solo en un renglón; ahora va a la derecha de la línea de ventas.
- **Abono a una venta:** decía "¡queda a paz y salvo!" aunque el cliente seguía debiendo otras ventas. Ahora dice "la venta queda pagada".
- **Badges:** el punto del semáforo salía encima del texto, porque un selector `> span` también le aplicaba al badge. Se cambió por clases propias.
- **Recibo anulado:** el valor seguía en verde; ahora sale tachado.

**Nota:** el panel de vista previa del editor no siempre dibuja el PDF dentro de la página (sale gris). Se comprobó que el archivo llega bien (`%PDF`); en Chrome se ve normal.

## Dashboard del inicio (adelanto de la Fase 9, 2026-11-02) ✅

**Hecho**
- El inicio ahora es un **dashboard**:
  - Barra con alcance, última actualización y "Nueva venta".
  - 4 indicadores con % frente a ayer a la misma hora.
  - Ventas por hora (hoy vs. ayer), tendencia de 7/30 días, dona de medios de pago, lo más vendido y vendedores de hoy.
  - Columna con caja, alertas (stock y cuentas) y accesos rápidos compactos.
- **Se actualiza solo** cada minuto y al volver a la pestaña, sin parpadear.
- **Gráficas compartidas** (`GraficaArea`, `GraficaBarras`, `GraficaDona`, `RankingBarras`) y paleta `--chart-1…6` para claro y oscuro.
- **Componentes quitados** porque los reemplaza el dashboard: `VentasHoy`, `AlertasStock` y `AlertasCuentasPagar`. `CajaHoy` ahora recibe los datos.

**Verificado contra el backend real** (con 73 ventas de prueba repartidas en 30 días y en varias horas; al final se borraron **solo** esos registros)
- **Admin:**
  - Indicadores: vendido $ 2.847.000, 18 ventas, ticket $ 158.167, utilidad $ 825.000, con flechas de variación.
  - La gráfica por hora compara con ayer; tendencia, dona (efectivo 58 %, transferencia 29 %, Nequi 12 %), top productos y ranking de 2 vendedores.
- **Vendedor:** "Tus ventas", sin utilidad (muestra el efectivo en caja), sin ranking y sin cuentas por pagar.
- **Estado vacío:** sin ventas, cada gráfica muestra su mensaje y el botón al punto de venta.
- **Tamaños y temas:** monitor (1440), tablet (768) en tema claro y celular (375) en oscuro, sin desborde.
- **Calidad:** lint y build sin errores; backend con 112 pruebas.

**Corregido durante la verificación**
- En laptop algunas tarjetas de la columna lateral se encogían (`align-items` de tablet): ahora todas tienen el mismo ancho.
- En la leyenda de la dona, "Efectivo" se cortaba: la leyenda va más compacta.
- En celular, "$ 1.263.000" se partía en dos líneas: el número es un poco más pequeño en móvil.

## Fase 5 — entrega 2: punto de venta y ventas (2026-11-02) ✅

**Hecho**
- **Punto de venta** (`/pos`):
  - Buscador grande con foco automático para el lector y la búsqueda por texto.
  - Carrito con +/−, precio y descuento con permiso, aviso de stock y guardado en el navegador.
  - Cliente opcional con registro rápido.
  - Cobro con billetes rápidos y cambio en grande, pago mixto y crédito (cliente, plazo, vencimiento y abono).
  - Al terminar: check animado, comprobante con vista previa (tirilla o carta), imprimir, enviar por correo y "Nueva venta" con Enter.
  - Atajos F2, F4, F8 y Supr. En celular, el carrito sube como panel.
- **Ventas:** tarjetas de hoy (con utilidad si hay permiso), filtros, semáforo de crédito, y detalle con comprobante y anulación (aviso claro si no se puede).
- **Inicio:** tarjeta "Ventas de hoy". **Menú:** Punto de venta y Ventas activos.
- **Compartidos nuevos:** `PdfVista`, `useAtajos`, `utils/imprimir.js`, y `obtenerArchivo()` en `utils/descargas.js`.

**Verificado contra el backend real** (con usuarios, productos, cliente, turno y ventas temporales; al final se borraron **solo** esos registros y el consecutivo volvió a 1)
- **Lector y búsqueda:** el código escaneado dos veces deja 2 unidades; la búsqueda "bujía" agrega la bujía; un código inexistente avisa.
- **Stock:** 4 unidades con 3 en stock ponen la línea en rojo y bloquean "Cobrar".
- **Carrito guardado:** sigue igual después de recargar la página.
- **Caja cerrada:** el efectivo no aparece; se vendió por Nequi (pide la referencia). Se vio el check, la vista previa de la tirilla y el aviso claro de que el correo no está configurado.
- **Efectivo:** con caja abierta, el billete rápido de $ 50.000 sobre $ 32.000 muestra el cambio de $ 18.000.
- **Crédito sin cliente:** se registró el cliente desde el cobro (con el documento ya escrito), el cobro volvió en crédito y a 15 días vence el 17 de noviembre.
- **Pago mixto:** $ 20.000 en efectivo y Nequi por los $ 12.000 que faltaban (se llenó solo).
- **Ventas:** las tarjetas de hoy cuadran (utilidad $ 51.800 = $ 151.800 − $ 100.000 de costo). Al anular una venta en efectivo, la caja muestra la salida y el neto queda correcto.
- **Vendedor:** sin botón de descuento ni crédito; ve solo su venta.
- **Tamaños:** el punto de venta se revisó en tablet (1024) y en celular (375), sin desborde horizontal.
- **Calidad:** lint y build sin errores.

**Corregido durante la verificación**
- En 1024 px con el menú abierto el buscador quedaba angosto: el carrito ahora mide 21rem (26rem en monitor) y el texto del buscador es más corto.
- "Nueva venta (Enter)" dependía del foco del botón; ahora Enter es un atajo real (si no se está escribiendo en un campo).

**Notas**
- El botón **Imprimir** abre el diálogo de impresión del navegador; no se pulsó en la prueba automática para no dejar un diálogo abierto. Se revisó la vista previa de los dos formatos.
- Con el panel del navegador oculto, las animaciones de los contadores se pausan (por eso una lectura mostró 0); la API devolvía los datos correctos.

## Fase 5 — entrega 1: caja y clientes (2026-11-02) ✅

**Hecho**
- **Caja:**
  - Turno cerrado con animación de apertura (cajón, billetes y monto). Turno abierto con tarjetas, ingresos y retiros, y movimientos con anulación.
  - Cierre con conteo por billetes y monedas o por total, con la diferencia en verde o rojo en vivo y confirmación.
  - Aviso para confirmar el último turno, con "Corregir conteo" o "Registrar conteo" si el cierre fue automático.
- **Historial:** cuadre por día, mes o año (tarjetas, gráfica, turnos y Excel), lista de turnos con filtros y detalle del turno con el conteo por billete.
- **Clientes:** listado con lo que debe cada uno, modal para crear o editar (se reutilizará en el punto de venta) y detalle con historial y cuentas por cobrar.
- **Inicio:** tarjeta "Caja de hoy" y accesos a Caja y Clientes. **Menú:** Caja, Historial de caja y Clientes.
- **Componente nuevo:** `ContadorDinero` (`utils/dinero.js`).

**Verificado contra el backend real** (con usuarios temporales; al final se borraron **solo** sus turnos, movimientos, el cliente de prueba y su auditoría)
- **Apertura** con animación (revisada en tablet).
- **Movimientos:**
  - Ingreso de $ 50.000 con chip de concepto.
  - Retiro de $ 1.000.000 rechazado ("En la caja solo hay $ 350.000").
  - Anular un movimiento devuelve el esperado.
- **Cierre:** con 3 × $ 100.000 + $ 20.000 + $ 10.000 + $ 5.000 aparece "Faltan $ 15.000" en rojo, pide confirmación, queda por confirmar y luego se confirma.
- **Cierre automático simulado:** aviso "falta el conteo"; con $ 302.000 contados muestra "Sobran $ 2.000" y queda confirmado.
- **Cuadre del día:** sobrantes $ 2.000, faltantes $ 15.000, neto −$ 13.000. La gráfica del mes y el detalle del turno con el conteo por billete funcionan.
- **Clientes:** el formulario vacío muestra 2 errores, el documento repetido da error en su campo, y el detalle carga.
- **Vendedor:** ve la caja pero no la abre, el historial da 403 y en clientes crea pero no edita.
- **Sin desborde horizontal** en móvil (375), tablet (768) y monitor (1440). El modal de conteo funciona en móvil.
- **Calidad:** lint y build sin errores.

**Corregido durante la verificación**
- El aviso al cerrar decía "Diferencia: -$ 15.000"; ahora dice "Faltan $ 15.000" o "Sobran …".

## Fase 4 (2026-11-02) ✅

**Hecho**
- **Proveedores:** listado con saldo pendiente y filtros (activos, con deuda, inactivos), modal para crear o editar, activar o desactivar con confirmación, y detalle con estado de cuenta (comprado, abonado, saldo, vencido), cuentas abiertas, últimas compras y pagos.
- **Nueva compra:**
  - Proveedor por buscador, o ya escogido desde el detalle.
  - Productos con el lector o el buscador; si el producto se repite, suma 1.
  - Cada línea muestra en vivo el costo neto, el **costo promedio nuevo**, el margen y el precio sugerido.
  - Pago de contado o a crédito (vencimiento automático y abono inicial).
  - Resumen con el total animado, confirmación, check animado y aviso al salir con la compra a medias.
- **Compras:** listado con filtros y semáforo, y detalle con anulación (con motivo y aviso claro si no se puede).
- **Cuentas por pagar:** tarjetas que filtran, semáforo (al día, por vencer, vencida), registrar pagos, barra de lo pagado, historial y anulación de pagos.
- **Inicio:** alerta de cuentas por pagar vencidas y por vencer, y accesos rápidos a Nueva compra y Cuentas por pagar.
- **Inventario:** proveedor principal en el formulario de producto y enlace "Ver compra" en el kardex.
- **Menú:** sección Compras con tres ítems. Nueva opción `excluir` en `menu.js` para no marcar un ítem en subrutas que tienen el suyo.
- **Componente nuevo:** `CheckExito` (compartido; lo usarán las ventas).

**Verificado contra el backend real** (con usuarios y datos temporales que se borraron al terminar)
- **Proveedor:** el formulario vacío muestra 2 errores. Se creó el proveedor y "Nueva compra" lo trae ya escogido.
- **Lector:** el mismo código dos veces deja cantidad 2; un código que no existe muestra el error.
- **Cálculos en pantalla iguales a los del backend:**
  - 10 en stock a $ 20.000 + 10 a $ 30.000 → costo promedio $ 25.000; precio sugerido $ 50.000 (mantiene el 50 %).
  - 20 a $ 5.000 con $ 10.000 de descuento e IVA 19 % → costo neto $ 4.500 y total $ 107.100.
  - Total de la compra $ 407.100.
- **Alertas y crédito:** con un precio de $ 26.000 aparece la alerta de margen (3,8 %). El crédito vence a 30 días, un abono mayor al total se rechaza y el abono sin método pide escogerlo.
- **Registro:** check animado y paso al detalle. El backend confirma stock 20, costo $ 25.000 y precio $ 50.000.
- **Anular con pago:** se bloquea con aviso y enlace a la cuenta.
- **Pagos:**
  - Mayor al saldo → error; transferencia sin referencia → error.
  - Pago de $ 107.100 → saldo $ 200.000 (51 %).
  - Anular los dos pagos devuelve el saldo a $ 407.100.
- **Anular la compra:** el producto vuelve a stock 10 y costo $ 20.000.
- **Cuenta vencida:** semáforo rojo que late, tarjeta "Vencido" que filtra y alerta en el inicio.
- **Inventario:** el proveedor principal se guarda; el kardex enlaza a las compras.
- **Aviso al salir:** con productos en la compra, salir pide confirmación; "Cancelar" se queda y "Sí, salir" sale.
- **Vendedor:** 403 en todas las rutas de compras, sin menú, sin accesos ni alerta.
- **Sin desborde horizontal** en móvil (375), tablet (768) y monitor (1440). En tablet el menú lateral se oculta y la barra fija ocupa el ancho.
- **Calidad:** lint y build sin errores.

**Corregido durante la verificación**
- El precio sugerido proponía **bajar** el precio cuando el costo era 0, y subir $ 100 solo por redondeo. Ahora solo sugiere subir, y si la diferencia pasa del 1 %.
- En el detalle de la compra, la tabla quedaba apretada en laptop. Ahora los totales van debajo y las dos columnas empiezan en monitor.
- El botón "Registrar" de la barra móvil se partía en dos líneas, y el lateral de Nueva compra quitaba mucho espacio en monitor.

**Incidente con los datos de prueba (resuelto)**
- Al limpiar se borró también un producto real que creaste mientras se hacía la prueba (PF-AKT-125). Se recuperó igual, con su movimiento de stock inicial, a partir de la auditoría. Desde ahora la limpieza borra solo lo que crea la prueba.

## Fase 3 (2026-11-02) ✅

**Hecho**
- **Productos:** lista con indicadores, filtros (categoría, marca, estado en la URL), búsqueda por moto y año, escáner y exportar a Excel.
- **Formulario por pasos** (Datos, Precios, Inventario, Motos): margen en vivo, alerta de precio menor al costo, "Calcular precio", crear marca sin salir, imagen y compatibilidades.
- **Detalle:** código de barras, precios, stock, motos, gráfica de stock y kardex. **Ajustar stock** con vista previa del stock y del costo promedio.
- **Movimientos** (kardex general con filtros), **Etiquetas** (EAN-13/CODE128, copias, 2 tamaños, impresión), **Importar Excel** (plantilla, resultado y tabla de errores), **Categorías** (árbol) y **Marcas**.
- **Inicio:** alertas de stock bajo y agotados con enlace a la lista filtrada; el acceso rápido a Productos ya funciona.
- **Componentes nuevos:** `Stepper`, `Autocomplete`, `CodigoBarras`, `LectorCodigo`, `FileDrop` y `SegmentedControl`.
- **Íconos nuevos:** `tag`, `printer`, `download`, `file`, `scan`, `minus`, `history`, `image`, `folder`, `sliders` y `motorcycle`.
- `utils/descargas.js` para bajar archivos con el token; `axiosClient` ahora guarda el `blob` del error.

**Verificado contra el backend real** (con usuarios y productos temporales; al final se borraron, junto con sus imágenes y su auditoría)
- **Formulario:** el paso 1 vacío muestra los errores; crear marca la deja seleccionada; precio menor al costo muestra −10 % y la alerta; "Calcular precio" al 40 % propone $ 36.700.
- **Producto creado** con imagen, código interno EAN-13 y compatibilidad AKT NKD 125 2018–2023.
- **Ajuste:** entrada de 10 a $ 26.000 sobre 24 a $ 22.000 → stock 34 y costo promedio $ 23.176 (correcto). Una salida de 99 se bloquea con "Solo hay 24 en stock".
- **Búsqueda:** `pastillas nkd 2020` encuentra el producto y `nkd 2025` no.
- **Importar:** la plantilla sin cambios crea 1 producto y 1 marca; un archivo dañado muestra "No se importó nada".
- **Etiquetas:** `?producto=1` agrega el producto con su código de barras en SVG.
- **Vendedor:** no ve costos ni botones de editar o ajustar, y `/inventario/movimientos` da 403.
- **Sin desborde horizontal** en móvil en las 8 pantallas del módulo.
- **Calidad:** lint y build sin errores.

**Corregido durante la verificación**
- Crear una marca desde el formulario no la dejaba seleccionada (el valor llegaba antes que la opción). Ahora el campo usa `Controller`.
- La importación fallida sin filas con error decía "Corrige estas filas"; ahora dice "Revisa el archivo".

## Fase 2 (2026-11-02) ✅

**Hecho**
- `NegocioContext`: nombre y logo del negocio en el login, el sidebar, el inicio y el título del navegador. Se actualizan sin recargar.
- **Página `/configuracion`** con 5 pestañas:
  - Negocio (con logo), Comprobantes, Caja, Métodos de pago y Apariencia.
  - La pestaña activa va en la URL.
  - Un aviso marca los cambios sin guardar, y hay modo solo lectura sin `configuracion.editar`.
- **Componentes nuevos:** `Tabs`, `MoneyInput`, `ImageUpload`, `OptionCard` y `AparienciaAjustes` (también en Mi perfil).
- **Inicio renovado:**
  - Bienvenida con saludo por hora, logo y reloj.
  - Accesos rápidos según el rol.
  - "Primeros pasos", que se marcan solos.
  - Estado del sistema.
- **Íconos nuevos:** `upload`, `arrow-up`, `arrow-down`, `clock`, `store`, `type` y `sparkles`.

**Verificado contra el backend real** (con usuarios temporales; al final se dejó la configuración, los métodos de pago y `uploads/` como estaban)
- **Logo:** se sube y aparece al instante en el sidebar, el inicio y el login.
- **Negocio:** guardar el nombre lo actualiza en el sidebar y en el título del navegador. El punto de cambios pendientes aparece y desaparece.
- **Comprobantes:** la vista previa muestra `RP-000125` y el IVA 150 % se rechaza.
- **Caja:** `MoneyInput` muestra `450.000` y las horas se validan.
- **Métodos de pago:** reordenar, desactivar Daviplata y crear "QR Bancolombia". Efectivo queda bloqueado.
- **Apariencia:** cambia el tema y la escala de letra.
- **Primeros pasos:** se marcan según los datos reales.
- **Vendedor:** sin Configuración en el menú, 403 en `/configuracion`, sin primeros pasos y con Apariencia en Mi perfil.
- **Sin desborde horizontal:** en monitor (1440) y tablet (768).
- **Calidad:** lint y build sin errores.

**Corregido durante la verificación**
- `axiosClient` tenía `Content-Type: application/json` fijo, y con eso axios convertía el `FormData` en JSON: el logo nunca llegaba. Ahora axios elige el tipo según el cuerpo.
- La vista previa del número se partía en dos líneas en móvil.
- Los campos de hora mostraban dos relojes.
- La fecha del inicio ponía mayúscula en cada palabra.

## Fase 1 (2026-11-02) ✅

**Hecho**
- **Sesión:**
  - `AuthContext`: verifica el token al abrir la app, cierra la sesión ante cualquier 401 y avisa el motivo con un toast.
  - Hooks `useAuth` y `usePermiso`, y `utils/permisos.js`.
- **Rutas:**
  - `ProtectedRoute` lleva al login y luego devuelve a la página de origen.
  - `PermissionRoute` muestra la página 403.
  - `GuestRoute` es solo para quien no tiene sesión.
- **Login con la moto en SVG**, con 5 estados animados (`idle`, `typing`, `loading`, `success` y `error`) y versión para `prefers-reduced-motion`.
- **Layout:**
  - Menú filtrado por permisos.
  - Topbar con avatar, nombre, rol y menú (Mi perfil y Cerrar sesión).
  - El inicio saluda con el nombre del usuario.
- **Usuarios:** filtros, tabla y tarjetas, modal para crear o editar, switch de estado con confirmación, restablecer contraseña y eliminar.
- **Roles:**
  - Listado.
  - Página para crear o editar con la matriz de permisos (marcar todo el módulo, buscador y barra de guardar).
  - Confirmación cuando los usuarios tendrán que volver a entrar.
  - Administrador en solo lectura.
- **Mi perfil:** editar datos de contacto y cambiar la contraseña (la sesión sigue con el token nuevo).
- **Componentes nuevos:** `PasswordInput` (con medidor de fuerza), `Avatar` y `Dropdown`.
- **Íconos nuevos:** `eye-off`, `key`, `user-plus` y `lock`.
- **Hook y utils:** hook `useListado` (para todos los listados), `utils/erroresFormulario.js` y `utils/validaciones.js`.
- **Toasts:** ya no repiten un mensaje que está en pantalla.

**Verificado contra el backend real** (con usuarios de prueba temporales que se borraron al terminar)
- Una ruta protegida sin sesión manda al login, y al entrar vuelve a esa misma ruta.
- **Login fallido:** la moto choca, sale el mensaje y el formulario tiembla.
- **Login correcto:** caballito y luego el panel.
- **Usuarios:**
  - El formulario vacío muestra 5 errores.
  - El usuario repetido muestra el error del backend en su campo.
  - Crear un usuario actualiza la lista y muestra un toast.
  - Desactivar pide confirmación y actualiza la fila.
- **Roles:**
  - Se creó un rol con "marcar todo el módulo" y la casilla a medias en Dashboard (14 permisos).
  - El Administrador sale en solo lectura.
- **Vendedor:** el menú sale filtrado y una ruta sin permiso muestra el 403.
- **Mi perfil:** editar datos funciona; al cambiar la contraseña la sesión sigue y el token se renueva.
- **Permisos cambiados:** si cambian los permisos del rol, la siguiente acción cierra la sesión con un solo aviso.
- **Tamaños revisados:** móvil (tarjetas, modales tipo hoja, sin desborde horizontal) y monitor (tabla completa y matriz en 3 columnas).
- `npm run lint` sin errores y `npm run build` correcto.

**Decisiones**
- **El login guarda la sesión cuando termina la animación** (1,4 s), y `GuestRoute` se encarga de llevar a la página de origen.
- **Activar un usuario no pide confirmación; desactivar sí**, porque cierra sus sesiones.
- **La contraseña propia solo se cambia en Mi perfil.** En la tabla no aparece "restablecer" para uno mismo.

## Fase 0 (2026-11-02) ✅

**Hecho**
- Sistema de diseño: variables, temas claro y oscuro, reset, base, animaciones y utilidades.
- `axiosClient` con token, evento de sesión expirada y errores normalizados. `endpoints.js`.
- `ThemeContext` (tema y tamaño de letra) y `ToastContext`.
- Hooks: `useTheme`, `useToast`, `useDebounce`, `useMediaQuery`, `useBloquearScroll`, `useFocusTrap` y `useContador`.
- Utils: `formatoMoneda`, `fechas`, `sesion`, `clases`, `aria` y `tema`.
- 23 componentes base, cada uno con su CSS en BEM.
- `AuthLayout` y `DashboardLayout` (sidebar colapsable, drawer móvil y topbar).
- Router: inicio con el estado del sistema, login provisional, catálogo `/dev/componentes` (solo desarrollo) y 404.
- `index.html` en español, con fuentes Poppins e Inter y tema aplicado antes de pintar.

**Verificado**
- `npm run lint` sin errores y `npm run build` compila. El catálogo de desarrollo no entra en el build.
- El inicio consulta `/salud` y muestra la API y MySQL conectados.
- Revisado en el navegador:
  - Móvil (375): drawer, tabla en tarjetas, modal tipo hoja, validación y toast.
  - Tablet (768): tema claro.
  - Laptop (1280): sidebar colapsado.
  - Monitor (1440): inicio.
- Sin errores en la consola.

**Decisiones**
- La documentación del frontend vive en `Frontend/docs/`, porque cada lado tiene su propio repositorio.
- El servidor de desarrollo usa el puerto **3001**; el backend lo permite en `CORS_ORIGIN`.
- Íconos SVG propios (`components/Icon`), sin librería de íconos.
- Fuentes desde Google Fonts, sin paquetes npm.

## Siguiente paso
El sistema está completo. Queda el despliegue en el servidor, que lo hace el dueño del proyecto.
