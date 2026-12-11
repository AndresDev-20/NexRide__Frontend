# Conteos de inventario (frontend)

Pantallas para contar lo que hay en el almacén y actualizar todas las cantidades de una vez. La
lógica y las reglas están en `Backend/docs/backend/conteos.md`.

## Rutas
| Ruta | Página | Permiso |
|---|---|---|
| `/inventario/conteos` | `ConteosPage` | `inventario.conteos.contar` o `inventario.conteos.aplicar` |
| `/inventario/conteos/:id` | `ConteoPage` | el mismo |

En el menú, **Inventario → Conteos** (ícono `clipboard-check`).

## Pantallas

### Lista (`ConteosPage`)
- Filtro por estado (Todos, Abiertos, Aplicados, Cancelados) y búsqueda por número o nombre. Los abiertos salen primero.
- **Nuevo conteo** (`NuevoConteoModal`): nombre, y opcionalmente categoría, ubicación y nota. Al crearlo entra directo a contar.

### Contar (`ConteoPage`)
- **Encabezado:** nombre y número, estado, alcance, quién lo abrió, aplicó o canceló, y la nota.
- **`ConteoProgreso`:** barra de avance ("95 de 120 productos contados", con el número animado) y tres bloques: **Van a subir**, **Van a bajar** y **Sin cambio**.
  - Muestran productos y unidades, y el valor en pesos si el usuario puede ver costos.
  - Ya aplicado, dicen "Subieron" y "Bajaron".
- **Panel de contar** (solo con el conteo abierto y el permiso `contar`):
  - **Modo:**
    - "Escribir cantidad": escaneas, aparece la tarjeta y escribes cuántos hay.
    - "Cada escaneo suma 1": se guarda con cada escaneo; una caja suma todas sus unidades.
  - **`BuscadorConteo`**, un solo campo grande para el lector y para buscar a mano:
    - Desde 2 letras muestra los productos que coinciden por **nombre**, **referencia (SKU)**, código o ubicación, con foto y si ya está contado. Cada palabra cuenta: "pastillas nkd" encuentra "Pastillas de freno NKD 125".
    - Busca en **todos** los productos, no solo en los de la categoría o ubicación del conteo, igual que el lector. Si es de otra categoría, la sugerencia lo marca ("De Bombillos") y la tarjeta lo avisa, pero se puede contar.
    - Se elige con clic, o con las flechas y Enter. En modo "sumar", elegir suma 1.
    - **Enter sin elegir = es un código.** Así trabaja el lector, que escribe rápido y termina con Enter. Si no hay producto con ese código pero sí sugerencias, pide elegir de la lista.
  - **`ConteoCaptura`:**
    - Muestra la foto, el nombre, la referencia, la ubicación, el stock del sistema y lo ya contado.
    - Tiene un **`TecladoNumerico`** en pantalla para tablet.
    - Botones: **Guardar** o **Reemplazar**, y **Sumar a lo contado** si ya estaba contado.
    - Si se escaneó una caja, la cantidad va en cajas y muestra el total en unidades.
    - Si con la tarjeta abierta se escanea otro producto, el código no se toma como cantidad: se cambia de producto. Más de 7 cifras o con letras = es un código.
  - **Último contado:** una tarjeta verde con un check que rebota, y la diferencia.
  - **Papel o Excel:** "Descargar hoja" y "Subir hoja" (`SubirConteoModal`, que muestra los errores por fila).
- **Conteo sin productos:** si la categoría o la ubicación del conteo no tiene productos activos, sale un aviso amarillo arriba. La lista dice "No hay productos en este conteo" en vez de "¡Todo contado!".
- **Lista de productos:**
  - **Filtros:** Sin contar (por defecto), Contados, Con diferencia y Todos, más búsqueda.
  - **Columnas:** producto, en sistema, contado, diferencia (+ verde, − rojo, "Igual"), quién contó, y los botones **Contar** o **Corregir** y quitar.
  - Tocar una fila también la abre para contar.
  - Con el conteo aplicado se ven los ajustes que se hicieron.
- **Aplicar conteo** y **Cancelar conteo** (permiso `aplicar`):
  - En móvil quedan fijos abajo.
  - Aplicar pide confirmación con el resumen (suben, bajan y sin contar).
  - Al terminar se muestra `CheckExito` ("Conteo aplicado").

## Archivos
| Archivo | Para qué |
|---|---|
| `modules/inventario/services/conteos.service.js` | Llamadas a la API, `ESTADOS_CONTEO` y `textoAlcance` |
| `modules/inventario/pages/ConteosPage.jsx/.css` | Lista |
| `modules/inventario/pages/ConteoPage.jsx/.css` | Contar, aplicar y cancelar (`ConteoVista` se monta cuando el conteo ya cargó) |
| `components/NuevoConteoModal` | Abrir un conteo |
| `components/ConteoProgreso` | Avance y resumen |
| `components/ConteoCaptura` | Tarjeta para escribir la cantidad |
| `components/BuscadorConteo` | Campo de escanear y buscar por nombre con sugerencias |
| `components/TecladoNumerico` | Teclado en pantalla (reutilizable) |
| `components/SubirConteoModal` | Subir la hoja de Excel |

Además se tocaron `api/endpoints.js`, `utils/permisos.js` (`CONTEOS_CONTAR` y `CONTEOS_APLICAR`), `app/router.jsx`, `layouts/DashboardLayout/menu.js` y `components/Icon/iconos.jsx` (`clipboard-check`).

## Esperas
- Aplicar espera hasta 5 minutos: 5.000 productos tardan unos 30 s.
- Subir el Excel espera hasta 2 minutos.

## Cómo probarlo
1. Entra como administrador. Si ya habías entrado, **vuelve a iniciar sesión**: hay permisos nuevos.
2. **Inventario → Conteos → Nuevo conteo**, con el nombre "Prueba" y una categoría pequeña.
3. Escanea un código, o escribe parte del nombre y elige de la lista. Luego escribe la cantidad con el teclado.
4. Cambia a "Cada escaneo suma 1" y escanea varias veces.
5. Toca un producto de la lista "Sin contar" y cuéntalo. Revisa "Con diferencia".
6. Descarga la hoja, llena unas cantidades y súbela.
7. **Aplicar conteo**: revisa el resumen y confirma. Mira el stock de los productos y el kardex (Movimientos, motivo "Conteo CON-…").
8. Prueba en tablet: el panel queda arriba y la lista abajo. En laptop van lado a lado.
