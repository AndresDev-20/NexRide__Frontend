# Frontend — Auditoría

Pantalla para ver quién hizo qué, cuándo y desde dónde: `/administracion/auditoria`.
Aparece en el menú **Administración → Auditoría** solo con el permiso `administracion.auditoria.ver`.

## Archivos

| Archivo | Para qué |
|---|---|
| `modules/administracion/pages/AuditoriaPage.jsx` + `.css` | La página |
| `modules/administracion/components/LineaTiempoAuditoria/` | Línea de tiempo agrupada por día |
| `modules/administracion/components/DetalleAuditoria/` | Panel lateral con el detalle y el antes → después |
| `modules/administracion/components/BotonHistorial/` | Botón "Historial" para las páginas de detalle |
| `modules/administracion/services/auditoria.service.js` | Llamadas a la API (listado, detalle, resumen, opciones, Excel) |
| `modules/administracion/utils/auditoria.js` | Tipos y colores, íconos por acción, agrupar por día, cómo mostrar un valor, ruta de cada registro |

## La pantalla

1. **Tarjetas** con números animados: acciones de hoy, usuarios activos hoy, acciones delicadas de la
   semana e ingresos fallidos de 7 días. Al tocarlas se filtra la lista (la activa se resalta).
2. **Gráficas de 30 días** (recharts): actividad por día (hoy resaltado), dona por módulo y
   "Quién hace más" (al tocar un usuario se filtra por él).
3. **Filtros**: búsqueda, periodo rápido (Hoy, 7 días, 30 días, Todo), desde y hasta, usuario, módulo,
   tipo, acción y el interruptor "Solo acciones delicadas". **Todos viven en la URL**, así que se
   pueden compartir, recargar o volver atrás sin perderlos. "Quitar filtros" deja todo limpio.
4. **Línea de tiempo** agrupada por día ("Hoy", "Ayer", "2 de diciembre de 2026"). Cada acción tiene:
   - Ícono de color según el tipo: verde crear, azul editar, rojo anular o eliminar, ámbar caja y
     stock, morado seguridad (la leyenda está encima de la lista).
   - Las iniciales de quien lo hizo, la frase ("**Carlos Pérez** anuló la venta CV-000128"), el motivo
     si lo hay y los campos que cambió.
   - Hora, módulo, rol y dispositivo (en móvil solo hora y módulo).
   - La marca **Delicada** (late si es un ingreso fallido) y el monto si lo hay.
   - Las filas entran en cascada.
5. **Detalle** al tocar una acción: panel que entra por la derecha (en móvil sube desde abajo).
   - Quién (con rol y usuario), cuándo, desde dónde (IP y dispositivo) y el registro tocado con
     **Abrir** (si tiene pantalla) y **Todo su historial**.
   - **Qué cambió**: campo por campo, lo de antes tachado en rojo → lo nuevo en verde. El dinero sale
     como `$ 38.000`, los sí/no como Sí/No y lo vacío como "vacío".
   - Al crear: "Datos con los que se creó". Al eliminar: "Datos que tenía".
   - "Ver datos técnicos (JSON)" plegado al final.
   - Se cierra con Esc, con la X o tocando el fondo.
6. **Exportar a Excel** descarga lo que se está viendo (con los mismos filtros).

Estados: skeleton mientras carga, mensaje de error con "Reintentar" y estado vacío (distinto si hay
filtros).

## Botón "Historial"

Está en el detalle de **venta**, **compra** y **producto**. Lleva a
`/administracion/auditoria?entidad=ventas&entidadId=12` y la página muestra arriba
"Historial de Ventas: CV-000001" con el botón **Ver todo** para quitar ese filtro.
Solo aparece si el usuario puede ver la auditoría.

Para ponerlo en otra página:

```jsx
import BotonHistorial from '../../administracion/components/BotonHistorial/BotonHistorial';
<BotonHistorial entidad="clientes" id={cliente.id} />
```

`entidad` es el nombre de la tabla en la base de datos.

## Colores

El morado de seguridad es nuevo: `--color-security` y `--color-security-soft` en `styles/themes.css`
(claro y oscuro), sobre `--nx-violet-400` y `--nx-violet-600` de `styles/variables.css`.
Los demás tipos usan los colores de estado de siempre (`success`, `primary`, `danger`, `warning`).

## Tamaños

- **Móvil:** tarjetas de 2 en 2, gráficas una debajo de otra, filtros en 2 columnas, detalle como hoja.
- **Tablet:** 4 tarjetas, la actividad a lo ancho y módulo y usuarios lado a lado, detalle a la derecha.
- **Laptop:** los 6 filtros en una fila.
- **Monitor:** las tres gráficas en una fila.
