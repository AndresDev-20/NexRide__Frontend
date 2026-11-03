# Frontend — Autenticación (Fase 1)

## Archivos
| Archivo | Para qué |
|---|---|
| `context/AuthContext.jsx` | Sesión: usuario, permisos (`Set`), login, logout y `tienePermiso()` |
| `hooks/useAuth.js` | Acceso al contexto: `const { usuario, tienePermiso, cerrarSesion } = useAuth()` |
| `hooks/usePermiso.js` | `usePermiso(PERMISOS.USUARIOS_CREAR)` devuelve `true` o `false`. Sirve para esconder botones |
| `utils/permisos.js` | Constantes con los códigos de permiso, que coinciden con el catálogo del backend |
| `utils/sesion.js` | Guarda y borra el token en localStorage (`nexride:token`) |
| `modules/auth/services/auth.service.js` | login, perfil, editar perfil y cambiar contraseña |
| `routes/ProtectedRoute.jsx` | Exige sesión |
| `routes/PermissionRoute.jsx` | Exige un permiso |
| `routes/GuestRoute.jsx` | Solo sin sesión (login) |
| `modules/auth/pages/LoginPage.jsx` | Formulario de login con la moto |
| `modules/auth/components/LoginMoto/` | La moto animada en SVG |
| `modules/auth/pages/PerfilPage.jsx` | Mi perfil |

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

- **Al abrir la app con un token guardado:** `AuthContext` consulta `/auth/perfil` y, mientras tanto, `ProtectedRoute` muestra "Verificando tu sesión…". Si el token ya no sirve, se borra.
- **Cuando la API responde 401:** cualquier 401 que no venga del login hace que `axiosClient` emita el evento `sesion:expirada` con el mensaje. `AuthContext` cierra la sesión y muestra ese mensaje en un toast.
- **Toasts repetidos:** si un mensaje igual ya está en pantalla, no se repite. Así el aviso de sesión cerrada y el error de la petición no salen dos veces.
- **Volver a la página de origen:** `ProtectedRoute` guarda en `state.desde` la página que se intentaba abrir, y `GuestRoute` lleva ahí después del login.
- **Cerrar sesión:** desde el menú del usuario (topbar). Borra el token y el estado.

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
  - La API devuelve un **token nuevo** y `actualizarToken()` lo guarda, así esta sesión sigue abierta.
  - Las sesiones en otros equipos se cierran.

## Pruebas manuales
1. Abre `/administracion/usuarios` sin sesión. Debe mandarte al login, y al entrar debe devolverte a Usuarios.
2. Escribe en el formulario y mira cómo acelera la moto. Envía una contraseña mala: la moto choca y aparece "Usuario o contraseña incorrectos".
3. Entra bien: la moto hace el caballito y se abre el panel.
4. Entra con un usuario Vendedor:
   - El menú no muestra Administración, Compras, Gastos ni Informes.
   - Si escribes `/administracion/roles` en la barra de direcciones, sale la página 403.
5. Con un administrador en otra ventana, cambia los permisos del rol Vendedor. En la ventana del vendedor, cualquier acción lo saca al login con "Tus permisos cambiaron…".
6. En Mi perfil, cambia la contraseña: sigues dentro, y la contraseña anterior ya no sirve.
