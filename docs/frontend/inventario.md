# Frontend — Inventario (Fase 3)

Pantallas para manejar los repuestos: productos, stock, kardex, etiquetas, importación de Excel, categorías y marcas.
Todo consume la API de la Fase 3A (ver `Backend/docs/backend/inventario.md`).

## Pantallas

| Ruta | Página | Permiso |
|---|---|---|
| `/inventario/productos` | `ProductosPage` | `inventario.productos.ver` |
| `/inventario/productos/nuevo` | `ProductoFormPage` | `inventario.productos.crear` |
| `/inventario/productos/:id` | `ProductoDetallePage` | `inventario.productos.ver` |
| `/inventario/productos/:id/editar` | `ProductoFormPage` | `inventario.productos.editar` |
| `/inventario/movimientos` | `MovimientosPage` | `inventario.movimientos.ver` |
| `/inventario/etiquetas` | `EtiquetasPage` | `inventario.etiquetas.imprimir` |
| `/inventario/importar` | `ImportarPage` | `inventario.productos.importar` |
| `/inventario/categorias` | `CategoriasPage` | `inventario.productos.ver` o `inventario.categorias.gestionar` |
| `/inventario/marcas` | `MarcasPage` | `inventario.productos.ver` o `inventario.marcas.gestionar` |

Sin `inventario.productos.ver_costos` el backend no manda costos ni márgenes, y las pantallas los esconden.

### Productos (`/inventario/productos`)
- **Arriba:** tarjetas con el total de productos, stock bajo y agotados.
- **Filtros:** buscador, categoría (con subcategorías), marca y estado (`Todos / Stock bajo / Agotados / Inactivos`).
  El estado se lee de la URL (`?estado=agotados`), así las alertas del inicio llevan directo al filtro.
- **Búsqueda por moto:** se escribe como habla el vendedor: `pastillas nkd 2020` busca por palabras en nombre, referencia, código, marca/modelo de moto, y el año debe caer en el rango de la compatibilidad.
- **Escanear:** abre un modal con `LectorCodigo`; si el código existe, va al detalle del producto.
- **Exportar** descarga un Excel con los filtros aplicados.
- En móvil la tabla se vuelve tarjetas.

### Formulario por pasos (`ProductoFormPage`)
4 pasos con `Stepper`: **Datos → Precios → Inventario → Motos compatibles**.
- Cada paso valida sus campos antes de avanzar.
- **Marca:** se puede crear una marca sin salir del formulario (queda seleccionada).
- **Precios:** el margen se calcula en vivo; si el precio es menor que el costo sale una alerta. "Calcular precio" propone un precio para el margen deseado, redondeado a la centena.
- **Inventario:** al crear se pide el stock inicial y su costo (queda como movimiento `inicial`). Al editar el stock **no se toca**: se cambia con "Ajustar stock".
- **Imagen:** al crear se guarda después del producto; al editar se sube al instante.
- **Compatibilidades:** marca, modelo, cilindraje y rango de años, con sugerencias de lo ya registrado.

### Detalle (`/inventario/productos/:id`)
Imagen, código de barras, precios, margen, stock con su estado, motos compatibles, gráfica de stock (recharts) y kardex.
Botones (según permisos): Editar, Ajustar stock, Etiquetas, Activar/Desactivar y Eliminar (solo con stock 0).

**Ajustar stock** (`AjusteStockModal`): entrada o salida, cantidad, costo (solo entradas) y motivo con chips rápidos.
Muestra en vivo el stock que queda y el nuevo costo promedio. Una salida mayor al stock se bloquea.

### Movimientos (`/inventario/movimientos`)
Kardex general con filtros por tipo, producto y fechas.

### Etiquetas (`/inventario/etiquetas`)
- Se agregan productos escaneando o buscando (también llega `?producto=ID` desde el detalle).
- Copias por producto, tamaño (50×25 o 60×40 mm) y qué mostrar (nombre, referencia, precio).
- **Imprimir** usa `window.print()`: con `@media print` solo sale la hoja de etiquetas.
- Códigos internos (prefijo `20`) salen en EAN-13; los demás en CODE128.

### Importar (`/inventario/importar`)
1. Descargar la plantilla (columnas, ejemplo e instrucciones).
2. Subir el Excel (`FileDrop`, solo `.xlsx`, máx. 5 MB).
3. Resultado: creados, actualizados, categorías y marcas nuevas.
   Si alguna fila tiene error **no se importa nada** y se muestra la tabla "Dónde / Qué corregir".

### Categorías y marcas
- **Categorías:** árbol principal → subcategorías con el total de productos. Crear, editar, activar/desactivar y eliminar (solo sin productos ni subcategorías).
- **Marcas:** listado paginado con búsqueda; mismas acciones.

### Inicio
`AlertasStock` (dashboard) muestra agotados y stock bajo con enlaces a la lista filtrada. Solo con `inventario.productos.ver`.

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/inventario/services/productos.service.js` | Productos: listar, obtener, buscar por código, crear, editar, imagen, compatibilidades, estado, eliminar, exportar e importar |
| `modules/inventario/services/catalogos.service.js` | Categorías y marcas |
| `modules/inventario/services/inventario.service.js` | Ajustes, movimientos, alertas y valorizado. Trae `TIPOS_MOVIMIENTO` y `UNIDADES` |
| `utils/descargas.js` | `descargarArchivo(ruta, params, nombre)`: baja un archivo con el token y lee el error si el backend responde JSON |
| `components/EstadoStock` | Insignia Disponible / Stock bajo (late) / Agotado |
| `components/ProductoMiniatura` | Imagen pequeña o ícono si no hay |
| `components/AjusteStockModal` | Modal de ajuste con vista previa |
| `components/KardexTabla` | Tabla de movimientos (detalle y página de movimientos) |
| `components/GraficaStock` | Gráfica de área del stock en el tiempo |
| `components/MarcaModal`, `CategoriaModal` | Crear y editar |
| `components/SelectCategoria` | Select con grupos (principal → subcategorías) |
| `components/CompatibilidadesEditor` y `FilaCompatibilidad` | Lista editable de motos |
| `components/EtiquetaProducto` | Una etiqueta con tamaño en mm |

## Componentes compartidos nuevos
Ver la tabla en `fundamentos.md`: `Stepper`, `Autocomplete`, `CodigoBarras`, `LectorCodigo`, `FileDrop` y `SegmentedControl`.

## Cómo probarlo
1. Backend y frontend arriba; entra como administrador.
2. **Productos → Nuevo producto:** recorre los 4 pasos (prueba un precio menor al costo y "Calcular precio").
3. En el detalle: **Ajustar stock** con una entrada con costo distinto y revisa el nuevo costo promedio y el kardex.
4. Busca `nombre moto año` en la lista (por ejemplo `pastillas nkd 2020`).
5. **Etiquetas:** agrega el producto, cambia copias y tamaño, e imprime (vista previa del navegador).
6. **Importar:** descarga la plantilla, súbela sin cambios (crea el producto de ejemplo) y luego sube un archivo dañado.
7. Entra como vendedor: no ve costos ni botones de edición, y Movimientos da 403.
