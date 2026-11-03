# Frontend — Administración: usuarios y roles (Fase 1)

## Archivos (`src/modules/administracion/`)
| Archivo | Para qué |
|---|---|
| `services/usuarios.service.js` | Listar, crear, editar, cambiar estado, restablecer contraseña y eliminar |
| `services/roles.service.js` | Roles y el catálogo de permisos (`listarPermisos`) |
| `pages/UsuariosPage.jsx` | Listado de usuarios con todas sus acciones |
| `pages/RolesPage.jsx` | Listado de roles |
| `pages/RolFormPage.jsx` | Crear o editar un rol con la matriz de permisos |
| `components/UsuarioFormModal/` | Modal para crear o editar un usuario |
| `components/RestablecerPasswordModal/` | Modal para poner una contraseña nueva |
| `components/PermisosMatriz/` | Matriz de permisos agrupada por módulo |

Además, a nivel general:
- `hooks/useListado.js`: listados paginados.
- `utils/erroresFormulario.js`: pasa los errores de la API a los campos.
- `utils/validaciones.js`: reglas de contraseña y email.

## Usuarios (`/administracion/usuarios`)
**Permiso para entrar:** `administracion.usuarios.ver`.

- **Filtros:** buscador (nombre, usuario, email o documento, con espera de 400 ms), rol y estado. Cambiar un filtro vuelve a la página 1.
- **Tabla** (tarjetas en móvil): avatar, nombre y @usuario, email, rol, estado, último acceso y acciones. Tu propia fila lleva la insignia "Tú".
- **Acciones según permiso:**
  | Acción | Permiso | Detalle |
  |---|---|---|
  | Nuevo usuario | `…usuarios.crear` | Modal con la contraseña y su medidor de fuerza |
  | Editar | `…usuarios.editar` | Mismo modal, sin contraseña. Tu propio rol no se puede cambiar |
  | Switch de estado | `…usuarios.desactivar` | **Desactivar pide confirmación**; activar no |
  | Restablecer contraseña | `…usuarios.restablecer_password` | Modal con contraseña y confirmación |
  | Eliminar | `…usuarios.eliminar` | Confirmación. Es borrado lógico |
- **No puedes desactivarte, eliminarte ni restablecerte la contraseña a ti mismo**: el switch y los botones no aparecen. Tu propia contraseña se cambia en Mi perfil.
- **Los errores del backend** (usuario o email repetido…) aparecen debajo del campo. Los demás (último administrador…) salen en un toast.

## Roles (`/administracion/roles`)
**Permiso para entrar:** `administracion.roles.ver`.

- **Tabla:** nombre (con la insignia "Sistema" en el Administrador), descripción, usuarios, permisos y estado. Al hacer clic en una fila se abre el rol.
- **Eliminar:** solo aparece para roles que no son de sistema, y queda deshabilitado si el rol tiene usuarios (el botón explica por qué).

### Crear o editar (`/administracion/roles/nuevo` y `/administracion/roles/:id`)
- **Datos:** nombre, descripción y un switch de activo (al editar).
- **Matriz de permisos (`PermisosMatriz`):**
  - Una tarjeta por módulo, con la casilla "marcar todo", que queda a medias si solo hay algunos marcados.
  - Contador "x de n" y borde azul cuando el módulo tiene permisos marcados.
  - Buscador por descripción o código.
  - En móvil va en 1 columna, en laptop en 2 y en monitor en 3.
- **Barra de guardar:** queda pegada abajo y avisa "Tienes cambios sin guardar" con un punto que late.
- **Confirmación:** si cambias permisos de un rol con usuarios, o de tu propio rol, se pide confirmación porque **esos usuarios tendrán que volver a entrar**.
- **Solo lectura:** el rol Administrador y quien no tenga `administracion.roles.editar` ven la página sin poder cambiar nada.

## `useListado` (para todos los listados futuros)
```js
const { datos, meta, cargando, error, recargar, reemplazar } = useListado(listarUsuarios, filtros);
```
- Vuelve a pedir los datos cuando cambia cualquier valor de `filtros`.
- Ignora respuestas viejas: si escribes rápido en el buscador, no aparece un resultado anterior.
- `reemplazar(item)` actualiza una fila sin recargar la tabla (por ejemplo, después del switch).

## Pruebas manuales
1. **Crear un usuario:**
   - Envía el formulario vacío: deben salir 5 mensajes de error.
   - Usa un usuario repetido: debe salir "Ya existe un usuario con ese nombre de usuario" debajo del campo.
   - Créalo bien: aparece en la lista con un toast.
2. **Desactivar:** con el switch, confirmando. Esa persona no puede entrar, y si tenía una sesión abierta, se le cierra.
3. **Restablecer la contraseña** de otro usuario y entrar con la nueva.
4. **Crear un rol:** marca todo Inventario con un clic y "Ver el dashboard". La casilla de Dashboard queda a medias y el contador dice 14. Guarda.
5. **Abrir el rol Administrador:** se ve en solo lectura, con el aviso.
6. **Probar en celular** (F12 → modo dispositivo): las tablas se ven como tarjetas, el modal sube desde abajo y la página no se desplaza hacia los lados.
