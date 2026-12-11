# Panel de Nexoon (frontend)

Lo ve **solo el superadmin de Nexoon**. Al entrar, `ProtectedRoute` lo lleva a `/plataforma`; a cualquier otro usuario que abra `/plataforma` lo devuelve al inicio.

> El panel **no muestra ventas ni datos del negocio** de los almacenes: solo uso, espacio, plan y estado.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `layouts/PlataformaLayout/` | Menú lateral oscuro (General: Inicio; Nexoon: Almacenes, Servidor, Planes, Soporte), quién está conectado y Salir. Barra superior con el título y el tema. En celular y tablet el menú es un cajón |
| `modules/plataforma/services/plataforma.service.js` | Todas las llamadas a `/plataforma/...` |
| `pages/TableroPage.jsx` | **Inicio**: almacenes, usuarios, disco/RAM/procesador, los que más espacio ocupan, almacenes por plan, sin actividad, ingresos fallidos y soporte abierto |
| `pages/EmpresasPage.jsx` | Almacenes: Almacén (nombre y NIT), Plan, Uso (`components/UsoTexto.jsx`), Estado y menú ⋯ (Ver detalle, Entrar en modo soporte, Suspender/Reactivar). Búsqueda, filtro por estado, paginación y **Nuevo almacén** |
| `pages/ServidorPage.jsx` | Disco, RAM, procesador, encendido, qué ocupa el disco (dona), crecimiento por día y días para llenarse, y espacio por almacén. **Medir ahora** repite la medición |
| `pages/PlanesPage.jsx` | Tarjetas de los planes (límites, módulos y cuántos almacenes lo tienen). Crear y editar con `components/PlanFormModal.jsx` (límite vacío = sin límite) |
| `pages/EmpresaDetallePage.jsx` | Datos, barras de uso contra los límites del plan, espacio en el servidor, plan, administradores y soporte reciente de un almacén. Acciones: editar, suspender/reactivar, cambiar plan, restablecer contraseña y **entrar en modo soporte** |
| `pages/SoportePage.jsx` | Historial: quién entró, a qué almacén, por qué, cuánto duró y cuántas acciones hizo |
| `components/EmpresaFormModal.jsx` | Crear un almacén (con su administrador) o corregir sus datos |
| `components/ClaveTemporalModal.jsx` | Muestra **una sola vez** la contraseña temporal, con botón Copiar |
| `components/MotivoModal.jsx` | Pide el motivo para suspender o para entrar en soporte (y el tiempo: 30 min, 1 h o 2 h) |
| `components/BannerSoporte/` | Aviso fijo arriba durante el soporte: almacén, motivo, cuenta regresiva y Salir |

## Planes en el almacén

- `AuthContext` guarda `plan` (`{ codigo, nombre, modulos, limites, uso }`) que llega en el login, al renovar y en el soporte.
- El menú esconde los módulos fuera del plan solo, porque el backend ya quita esos permisos.
- `PermissionRoute`: si falta un permiso porque el plan no incluye el módulo (`moduloFueraDelPlan` en `utils/permisos.js`), muestra "Tu plan no incluye Cartera" (`PlanNoIncluyePage`) en vez de "Sin permiso".
- `hooks/useLimitePlan.js` pregunta `GET /plan` y `components/AvisoPlan` muestra "Usas 2 de 3 usuarios de tu plan Básico" en **Usuarios** y **Productos**: amarillo desde el 75 %, rojo en el tope (y el botón Nuevo se bloquea). Las cajas no tienen pantalla para crear: su límite lo aplica el backend.
- `components/BarraUso` es la barra reutilizable de "usado de un tope" (verde/azul, amarilla al 75 %, roja al 90 %).

## Modo soporte (cómo funciona)

- `AuthContext` guarda la sesión de soporte (`soporte`) y expone `entrarSoporte` y `salirSoporte`. Mientras dura, `empresa` y `permisos` son los del almacén (todos) y el rol que se ve es "Soporte Nexoon".
- El token de soporte vive **solo en memoria** (`utils/sesion.js`), aparte del token del panel. `tokenPara(url)` decide cuál usar: `/plataforma/...` y `/auth/...` van con el del panel; todo lo demás con el de soporte.
- El token de soporte **no se renueva**. Si una petición con él responde 401, `axiosClient` emite `soporte:terminado` y el `AuthContext` vuelve al panel con un aviso.
- Al recargar la página, el `AuthContext` pregunta `GET /plataforma/soporte/actual` y, si hay una sesión abierta, sigue en soporte.
- Cuando la cuenta regresiva llega a cero, el banner sale solo. En los últimos 5 minutos se pone amarillo y el reloj late.
- Cerrar sesión estando en soporte también cierra el soporte.

## Cómo probarlo

1. Crea el superadmin (ver `Backend/docs/backend/plataforma.md`) y entra con él.
2. **Inicio**: deben salir las cifras y el servidor, sin ventas. **Servidor** y **Planes** se abren desde el menú lateral.
3. **Almacenes → tu almacén → Entrar en modo soporte**: escribe un motivo, elige 30 min. Debe abrir el inicio del almacén con el banner azul arriba.
4. Recarga la página (F5): debes seguir en soporte.
5. Toca **Salir** en el banner: vuelves al panel. En **Soporte** aparece la sesión.
