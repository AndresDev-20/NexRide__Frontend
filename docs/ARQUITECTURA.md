# NexRide Frontend — Arquitectura

Aplicación web en **React + Vite**, solo JavaScript. Habla con la API del backend por HTTP (`VITE_API_URL`).

## Carpetas

```
Frontend/
├── index.html              Fuentes, favicon y script que aplica el tema antes de pintar
├── .env / .env.example     VITE_API_URL
├── public/                 Archivos servidos tal cual (logo)
├── docs/                   Esta documentación
└── src/
    ├── main.jsx            Monta la app e importa los estilos globales
    ├── App.jsx             Providers + Router
    ├── app/
    │   ├── router.jsx      Todas las rutas
    │   └── providers.jsx   ThemeProvider, ToastProvider y AuthProvider
    ├── api/
    │   ├── axiosClient.js  Instancia de axios: token, 401 y errores normalizados
    │   └── endpoints.js    URLs de la API
    ├── context/            ThemeContext, ToastContext y AuthContext
    ├── hooks/              useTheme, useToast, useDebounce, useMediaQuery, useBloquearScroll,
    │                       useFocusTrap, useContador
    ├── components/         Componentes reutilizables, cada uno en su carpeta con su .css
    ├── layouts/
    │   ├── AuthLayout/     Pantallas sin sesión
    │   └── DashboardLayout/  Sidebar + Topbar + contenido (y menu.js)
    ├── routes/             ProtectedRoute, PermissionRoute y GuestRoute
    ├── modules/            Un módulo por cada parte del negocio
    │   └── <modulo>/  pages/  components/  services/  hooks/
    ├── styles/             Sistema de diseño (ver GUIA_CSS.md)
    └── utils/              formatoMoneda, fechas, sesion, clases, aria, tema
```

## Flujo de datos

```mermaid
flowchart LR
  P[Página<br/>modules/x/pages] --> S[Service del módulo<br/>modules/x/services]
  S --> A[axiosClient]
  A -->|Bearer token| API[(API /api/v1)]
  API -->|"{ ok, data, message, meta }"| A
  A -->|error normalizado<br/>{ status, message, errors }| S
  S --> P
```

Reglas:
- **Las páginas nunca llaman a axios.** Usan el service de su módulo, por ejemplo `modules/dashboard/services/salud.service.js`.
- **El service devuelve los datos ya limpios** (`data.data`, `meta`) y deja pasar el error normalizado.
- **Las páginas muestran el error** con `EmptyState variante="error"` o con `toast.error(error.message)`.

## axiosClient
- `baseURL` = `import.meta.env.VITE_API_URL`.
- Agrega `Authorization: Bearer <token>` si hay token (`utils/sesion.js`).
- Si cualquier petición, salvo el login, responde **401**, emite el evento `sesion:expirada`. AuthContext lo escucha, cierra la sesión y muestra el motivo en un toast.
- Todos los errores llegan como `{ status, message, errors, data }`:
  - Si el servidor está apagado o no hay red: `status: 0` y `message: 'No se pudo conectar con el servidor…'`.
  - Los errores de validación del backend llegan en `errors: [{ campo, mensaje }]`.

## Estado global
| Contexto | Hook | Para qué |
|---|---|---|
| ThemeContext | `useTheme()` | `tema`, `alternarTema()`, `tamanoLetra` y `setTamanoLetra()`. Se guardan en localStorage. |
| ToastContext | `useToast()` | `toast.exito()`, `.error()`, `.aviso()` y `.info()`. |
| AuthContext | `useAuth()`, `usePermiso()` | Usuario, permisos, login, logout y `tienePermiso()`. Ver `frontend/auth.md`. |

El resto del estado vive en cada página (`useState`). No usamos Redux ni nada parecido.

## Rutas
- `/login`: `AuthLayout`.
- `/` y todo lo demás: `DashboardLayout`, protegido con `ProtectedRoute`. Cada módulo va dentro de `PermissionRoute`.
- `/dev/componentes`: catálogo del sistema de diseño. **Solo existe en desarrollo**; Vite lo quita del build de producción.
- `*`: página 404 dentro del panel.

Los módulos grandes se cargan con `lazy()`, y `DashboardLayout` muestra un `Loader` mientras llegan.

## Formatos
- **Dinero:** `formatoMoneda(1250000)` devuelve `$ 1.250.000`.
- **Fechas:** `formatearFecha`, `formatearFechaHora` y `hoyBogota()`, siempre en hora de Colombia. La API envía `'AAAA-MM-DD HH:mm:ss'` en hora local y `aFecha()` le agrega `-05:00`.
