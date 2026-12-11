# Frontend — Fundamentos (Fase 0)

## Puesta en marcha
```bash
cd Frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:4000/api/v1
npm run dev              # http://localhost:3001
```
El backend debe estar corriendo y su `CORS_ORIGIN` debe incluir `http://localhost:3001`.

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga automática (puerto 3001). |
| `npm run build` | Compila para producción en `dist/`. |
| `npm run preview` | Sirve el `dist/` compilado para probarlo. |
| `npm run lint` | Revisa el código con ESLint. |

## Pantallas
| Ruta | Pantalla | Detalle |
|---|---|---|
| `/` | Inicio | Bienvenida, **estado del sistema** (consulta `/salud`) y próximos módulos. Se reemplaza por el dashboard en la Fase 9. |
| `/login` | Login provisional | El formulario real y la moto llegan en la Fase 1. |
| `/dev/componentes` | Catálogo | Todos los componentes con sus variantes. Solo en desarrollo. |
| cualquier otra | 404 | |

## Componentes base (`src/components/`)

| Componente | Props principales |
|---|---|
| `Button` | `variante` (primary, secondary, ghost, danger, success), `tamano` (sm, md, lg), `icono`, `iconoDerecha`, `cargando`, `anchoCompleto`, `soloIcono` |
| `Input` | `etiqueta`, `error`, `ayuda`, `requerido`, `icono`, `sufijo` + cualquier prop de `<input>`. Compatible con `register()`. |
| `Select` | Igual que Input, más `opciones=[{ valor, etiqueta }]` y `placeholder` |
| `Textarea` | Igual que Input, más `filas` |
| `Checkbox` | `etiqueta`, `descripcion`, `indeterminado` |
| `Switch` | `etiqueta`, `descripcion`, `checked`, `onChange` |
| `Modal` | `abierto`, `onClose`, `titulo`, `descripcion`, `pie`, `tamano` (sm, md, lg), `cerrarAlTocarFondo` |
| `ConfirmDialog` | `abierto`, `titulo`, `mensaje`, `textoConfirmar`, `variante` (danger, warning, primary), `cargando`, `onConfirm`, `onCancel` |
| `Table` | `columnas=[{ clave, titulo, render, principal, alinear, acciones, ocultarEnMovil }]`, `datos`, `cargando`, `error`, `onReintentar`, `vacio`, `onFilaClick` |
| `Pagination` | `meta` (el de la API), `onCambiar(page)` |
| `SearchBar` | `onBuscar(texto)` (con debounce), `placeholder`, `tamano` (md, lg), `espera` |
| `Badge` | `variante`, `punto`, `pulso`, `icono` |
| `Card` | `titulo`, `descripcion`, `acciones`, `pie`, `interactiva`, `sinPadding` |
| `StatCard` | `titulo`, `valor`, `formato` (moneda, numero, porcentaje), `icono`, `color`, `tendencia={ valor, texto }`, `cargando` |
| `PageHeader` | `titulo`, `descripcion`, `acciones`, `volverA` |
| `Toast` | Se usa con `useToast()`, no directo |
| `Loader` | `texto`, `tamano`, `pantallaCompleta` |
| `Skeleton` | `forma` (texto, rectangulo, circulo), `ancho`, `alto`, `lineas` |
| `EmptyState` | `titulo`, `descripcion`, `icono`, `accion`, `variante="error"`, `onReintentar`, `compacto` |
| `Icon` | `nombre`, `tamano`, `titulo`. Los íconos están en `Icon/iconos.jsx`. |
| `ThemeToggle` | Botón sol/luna |
| `Logo` | `soloIcono`, `tamano`, `lema` |
| `FormField` | Envoltura interna de Input, Select y Textarea |
| `PasswordInput`, `Avatar`, `Dropdown` | Fase 1. Ver `frontend/auth.md` |
| `Tabs`, `MoneyInput`, `ImageUpload`, `OptionCard`, `AparienciaAjustes` | Fase 2. Ver `frontend/configuracion.md` |
| `Stepper` | Fase 3. `pasos=[{ titulo }]`, `actual`, `completados`, `onIr(indice)` |
| `Autocomplete` | Fase 3. `etiqueta`, `valor`, `onCambiarTexto`, `buscar(texto)` (promesa), `renderOpcion`, `claveOpcion`, `onSeleccionar`, `minimo`, `renderVacio(texto, cerrar)` (qué mostrar si no hay resultados, por ejemplo un botón "Crear"). Busca con debounce y se maneja con el teclado |
| `CodigoBarras` | Fase 3. `valor`, `alto`, `ancho`, `mostrarTexto`, `tamanoTexto`. EAN-13 si el código es válido, si no CODE128 (jsbarcode) |
| `LectorCodigo` | Fase 3. `onCodigo(codigo)` (promesa; si falla, la caja tiembla), `placeholder`, `tamano`, `autoFocus`, `accionError({ codigo, error, limpiar })` (un botón junto al error, por ejemplo "Crear producto con este código"). Sirve con lector USB (escribe y da Enter) |
| `FileDrop` | Fase 3. `extensiones`, `maxMB`, `archivo`, `onArchivo`, `texto`, `disabled` |
| `SegmentedControl` | Fase 3. `opciones=[{ valor, etiqueta }]`, `valor`, `onCambiar`, `etiqueta`, `tamano` |
| `ContadorDinero` | Fase 5. `conteo` ({ "50000": 2 }), `onCambiar(conteo)`, `denominaciones`, `disabled`. Conteo por billetes y monedas con botones +/− grandes. Utilidades en `utils/dinero.js` |
| Hook `useAtajos` | Fase 5. `useAtajos({ F2: fn, Enter: fn }, { activo })`: atajos de teclado de una pantalla |
| `PdfVista` | Fase 5. `cargar()` (promesa con el Blob del PDF), `clave` (recarga al cambiar), `formato` (carta o tirilla). Para imprimir: `utils/imprimir.js` |
| `GraficaArea` | Dashboard. `datos`, `series=[{ clave, nombre, color?, tipo: 'area'|'linea', punteada? }]`, `ejeX`, `formatoEjeX`, `formatoValor`, `alto`. Área con degradado y líneas para comparar |
| `GraficaBarras` | Dashboard. `datos`, `clave`, `ejeX`, `formatoEjeX`, `formatoEtiqueta`, `resaltarUltimo`, `alto` |
| `GraficaDona` | Dashboard. `datos=[{ nombre, valor }]`, `tituloCentro`, `formatoValor`. Total en el centro y leyenda con % |
| `RankingBarras` | Dashboard. `items=[{ id, titulo, subtitulo, valor, enlace?, avatar? }]`. Barras horizontales animadas. Colores y ejes en `utils/graficas.js` |
| `CheckExito` | Fase 4. `visible`, `titulo`, `detalle`. Capa de "¡Listo!" con check que rebota; el padre decide cuándo ocultarla |

## Layouts
- **DashboardLayout:**
  - Laptop en adelante: sidebar fijo y colapsable. El estado se guarda en localStorage.
  - **Menú en grupos desplegables** (`menu.js`, `SidebarGrupo.jsx`, `SidebarEnlace.jsx`): Inicio · Ventas · Caja · Inventario · Compras · Cartera y financieras · Gastos · Informes · Administración (· Desarrollo, solo en desarrollo).
    - Un grupo con un solo ítem (Inicio, Informes) es un enlace directo.
    - Al tocar un grupo se abre y se cierran los demás (acordeón). El grupo de la página actual se abre solo y su ícono se enciende.
    - Si un grupo cerrado tiene pendientes (por ejemplo, pedidos por cobrar), el número se ve en el encabezado.
    - Sidebar colapsado: al pasar el mouse o tocar el ícono de un grupo sale una ventanita flotante con sus opciones (se cierra con Esc o al navegar).
  - Móvil y tablet: drawer con fondo oscuro, que se cierra con Esc, al tocar fuera o al elegir una opción.
  - Topbar con título, tema y usuario (provisional hasta la Fase 1).
  - Transición en cada cambio de página.
  - Al cambiar de página la pantalla vuelve arriba (`useLayoutEffect` sobre la ruta). Cambiar de página de un listado o un filtro no la mueve.
- **AuthLayout:** panel de marca y contenido. En laptop van en dos columnas; en móvil, apilados.

## Accesibilidad incluida
- El foco del teclado queda atrapado dentro de modales y del drawer, y vuelve a su sitio al cerrar.
- `Esc` cierra modales, el drawer y limpia el buscador.
- Los campos con error llevan `aria-invalid` y `aria-describedby`.
- Los toasts se anuncian a los lectores de pantalla (`role="status"` o `"alert"`).
- El foco es visible al navegar con teclado.
- Se respeta `prefers-reduced-motion`.

## Pruebas manuales
1. Abre `http://localhost:3001`. En "Estado del sistema" deben aparecer **Activo** y **Conectada**.
2. Apaga el backend y presiona **Actualizar**. Debe salir "No hay conexión con el servidor" con el botón Reintentar.
3. Cambia el tema con el botón sol/luna y recarga: el tema se mantiene y no parpadea.
4. En `/dev/componentes`:
   - Cambia el tamaño de letra.
   - Abre el modal, envíalo vacío y revisa que salga "El nombre es obligatorio".
   - Prueba los 4 toasts.
   - Prueba el ConfirmDialog.
5. Con las herramientas del navegador (F12 → modo dispositivo):
   - **Móvil:** el menú es un drawer, la tabla se ve en tarjetas y el modal sube desde abajo.
   - **Laptop:** el sidebar colapsa a solo íconos.
6. Abre una ruta inexistente, por ejemplo `/abc`, y revisa que salga la página 404.
