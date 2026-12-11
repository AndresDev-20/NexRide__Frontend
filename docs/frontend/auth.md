# Frontend — Autenticación (Fase 1, actualizada en la Fase 2 multiempresa)

## Archivos
| Archivo | Para qué |
|---|---|
| `context/AuthContext.jsx` | Sesión: usuario, empresa actual, lista de empresas, permisos (`Set`), login, logout, cerrar todas las sesiones, cambiar de empresa y `tienePermiso()` |
| `hooks/useAuth.js` | Acceso al contexto: `const { usuario, tienePermiso, cerrarSesion } = useAuth()` |
| `hooks/usePermiso.js` | `usePermiso(PERMISOS.USUARIOS_CREAR)` devuelve `true` o `false`. Sirve para esconder botones |
| `utils/permisos.js` | Constantes con los códigos de permiso, que coinciden con el catálogo del backend |
| `utils/sesion.js` | Guarda el access token **solo en memoria** (nunca en localStorage) |
| `api/axiosClient.js` | Manda la cookie (`withCredentials`), renueva la sesión en silencio cuando el token vence y repite la petición |
| `modules/auth/services/auth.service.js` | login, renovar, logout, cerrar todas, empresas, cambiar empresa, perfil y cambiar contraseña |
| `routes/ProtectedRoute.jsx` | Exige sesión |
| `routes/PermissionRoute.jsx` | Exige un permiso |
| `routes/GuestRoute.jsx` | Solo sin sesión (login) |
| `modules/auth/pages/LoginPage.jsx` | Formulario de login con la moto |
| `modules/auth/components/LoginMoto/` | La moto animada en SVG |
| `modules/auth/pages/PerfilPage.jsx` | Mi perfil |
| `modules/auth/pages/PasswordTemporalPage.jsx` | Pantalla obligatoria para cambiar una contraseña temporal |
| `layouts/DashboardLayout/SelectorEmpresa.jsx` | Selector de empresa en la barra superior (solo con dos o más empresas) |
| `modules/plataforma/pages/PanelNexoonPage.jsx` | Lo que ve el superadmin de Nexoon (por ahora la bienvenida; Fase 5) |

## Ciclo de la sesión

```mermaid
sequenceDiagram
  participant U as Usuario
  participant L as LoginPage
  participant A as AuthContext
  participant API
  U->>L: usuario + contraseña
  L->>A: autenticar()
  A->>API: POST /auth/login
  API-->>L: { token, usuario, permisos }
  Note over L: moto: caballito (1,4 s)
  L->>A: establecerSesion() → guarda token
  Note over A: GuestRoute lleva a la página de origen
  U->>API: cualquier petición (axios agrega el token)
  API-->>A: 401 (permisos cambiaron, usuario desactivado…)
  A->>U: toast "Sesión cerrada" + vuelve al login
```

### Sesión con dos tokens (Fase 2 multiempresa)
- **Access token (15 minutos):** llega en la respuesta del login y se guarda **en memoria**. Si alguien logra inyectar código en la página, no encuentra una sesión guardada que robar.
- **Refresh token (7 días):** viaja en una cookie `httpOnly` que JavaScript no puede leer. axios la manda sola gracias a `withCredentials: true`.
- **Al abrir o recargar la app:** `AuthContext` llama `POST /auth/refresh`. Si la cookie sirve, recibe la sesión; si no, muestra el login. Mientras tanto, `ProtectedRoute` muestra "Verificando tu sesión…".
- **Cuando el token vence (401):** `axiosClient` renueva en silencio y **repite la petición**. El usuario no nota nada y el POS no pierde el carrito.
  - Si diez peticiones vencen juntas, todas esperan la misma renovación.
  - Si otra pestaña renovó en el mismo instante, reintenta una vez con la cookie nueva.
  - Cada renovación emite `sesion:renovada`, y `AuthContext` actualiza la empresa y los permisos. Si el administrador cambió los permisos, se aplican solos, sin sacar a nadie.
- **Si la sesión ya no se puede renovar** (cerraron todas las sesiones, desactivaron al usuario, suspendieron la empresa): `axiosClient` emite `sesion:expirada` con el mensaje, y `AuthContext` cierra la sesión y lo muestra en un toast.
- **Toasts repetidos:** si un mensaje igual ya está en pantalla, no se repite. Así el aviso de sesión cerrada y el error de la petición no salen dos veces.
- **Volver a la página de origen:** `ProtectedRoute` guarda en `state.desde` la página que se intentaba abrir, y `GuestRoute` lleva ahí después del login.
- **Cerrar sesión:** desde el menú del usuario (topbar). Llama `POST /auth/logout`, que cierra la sesión en el servidor, y borra el token y el estado.
- **Cerrar sesión en todos los equipos:** en Mi perfil → Sesiones, con confirmación.

### Varias empresas
- La empresa actual (`empresa`) llega con la sesión. Su nombre y su logo pasan a `NegocioContext`, y así se ven en el sidebar.
- Si el usuario pertenece a dos o más empresas, aparece el **selector** en la barra superior. Al escoger otra, la API abre una sesión nueva y la app **se recarga**, para que no quede en pantalla nada de la empresa anterior.
- El carrito del POS se guarda por empresa: el de una empresa no aparece en otra.
- El login muestra la marca NexRide, porque todavía no se sabe de qué empresa es la persona.

### Contraseña temporal y superadmin (`ProtectedRoute`)
- Si `usuario.debeCambiarPassword` es verdadero, solo se ve `PasswordTemporalPage`. Al guardar, la API entrega una sesión nueva y se abre el panel. Si la API responde 403 `DEBE_CAMBIAR_PASSWORD`, axios lo avisa y se muestra la misma pantalla.
- Si `usuario.esAdminPlataforma` es verdadero, se ve `PanelNexoonPage` en lugar del panel de un almacén.

## Rutas
```jsx
{ element: <GuestRoute />, children: [{ element: <AuthLayout />, children: [{ path: '/login', ... }] }] },
{ element: <ProtectedRoute />, children: [{ path: '/', element: <DashboardLayout />, children: [
  { path: 'administracion/usuarios', element: <PermissionRoute permiso={PERMISOS.USUARIOS_VER}><UsuariosPage /></PermissionRoute> },
  ...
]}]}
```
Sin el permiso, `PermissionRoute` muestra `SinPermisoPage` (403) dentro del panel.

> **Importante:** esconder un botón o una ruta es solo comodidad. **La seguridad real está en el backend**: cada endpoint revisa `autorizar('codigo')`.

## Menú por permisos
Cada ítem de `layouts/DashboardLayout/menu.js` tiene su `permiso`. `menuSegunPermisos(tienePermiso)` quita lo que el rol no puede ver y oculta las secciones que quedan vacías.

## Login con la moto
`LoginPage` maneja el estado de la moto con un solo `useState`:

| Evento | Estado | Vuelve a |
|---|---|---|
| Escribe en un campo | `typing` | `idle`, 1,2 s después de la última tecla |
| Envía el formulario | `loading` (mínimo 0,7 s, para que se vea) | — |
| La API acepta | `success` | Tras 1,4 s se abre el panel |
| La API rechaza (401, 403, 429…) | `error` + mensaje + formulario que tiembla | `idle`, 2 s después |

Los tiempos están como constantes arriba de `LoginPage.jsx` y deben coincidir con las animaciones de `LoginMoto.css`. El detalle de cada animación está en [GUIA_ANIMACIONES.md](../GUIA_ANIMACIONES.md).

## Mi perfil (`/perfil`)
- **Mis datos:** nombre, email y teléfono. El usuario y el rol no se pueden editar aquí.
- **Cambiar contraseña:** pide la actual, la nueva (con medidor de fuerza) y la confirmación.
  - La API devuelve una **sesión nueva** (token y cookie) y `establecerSesion()` la guarda, así esta sesión sigue abierta.
  - Las sesiones en otros equipos se cierran.

## Pruebas manuales
1. Abre `/administracion/usuarios` sin sesión. Debe mandarte al login, y al entrar debe devolverte a Usuarios.
2. Escribe en el formulario y mira cómo acelera la moto. Envía una contraseña mala: la moto choca y aparece "Usuario o contraseña incorrectos".
3. Entra bien: la moto hace el caballito y se abre el panel.
4. Entra con un usuario Vendedor:
   - El menú no muestra Administración, Compras, Gastos ni Informes.
   - Si escribes `/administracion/roles` en la barra de direcciones, sale la página 403.
5. Con un administrador en otra ventana, cambia los permisos del rol Vendedor. En la ventana del vendedor, la siguiente acción renueva la sesión sola y el menú se actualiza con los permisos nuevos.
6. En Mi perfil, cambia la contraseña: sigues dentro, y la contraseña anterior ya no sirve.
7. Recarga la página (F5): sigues dentro, sin volver a escribir la contraseña.
8. Déjala abierta más de 15 minutos y haz cualquier acción: funciona sin pedir nada (renovación silenciosa).
9. Cierra sesión y usa el botón "Atrás" del navegador: no vuelve a entrar.
10. Restablece la contraseña de un vendedor desde Usuarios y entra con él: debe salir "Crea tu contraseña".
11. Entra con el superadmin (`PLATAFORMA_USUARIO` del `.env` del backend): debe salir el Panel Nexoon.
