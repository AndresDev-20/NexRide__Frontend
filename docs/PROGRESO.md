# NexRide Frontend — Progreso

| Fase | Estado |
|---|---|
| 0 — Fundamentos | ✅ 2026-11-02 |
| 1 — Autenticación y Administración | ✅ 2026-11-02 |
| 2 — Configuración del negocio | ✅ 2026-11-02 |
| 3 — Inventario | ✅ 2026-11-02 |
| 4 — Compras y cuentas por pagar | ✅ 2026-11-02 |
| 5 — Caja y ventas | ✅ 2026-11-02 |
| 6 — Cartera | ⏳ |
| 7 — Gastos | ⏳ |
| 8 — Informes | ⏳ |
| 9 — Dashboard | 🔶 Inicio con dashboard listo (adelantado); faltan cartera y gastos |
| 10 — Pulido y despliegue | ⏳ |

---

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
Fase 6 — parte A (Backend): cartera (abonos de clientes con entrada a la caja si son en efectivo, estado de cuenta, vencidas y edades de cartera).
