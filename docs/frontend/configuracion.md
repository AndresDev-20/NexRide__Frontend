# Frontend — Configuración y dashboard inicial (Fase 2)

## Archivos
| Archivo | Para qué |
|---|---|
| `context/NegocioContext.jsx` y `hooks/useNegocio.js` | Nombre y logo del negocio para toda la app (login, sidebar, inicio y título de la pestaña) |
| `utils/archivos.js` | `urlArchivo('/uploads/…')` arma la URL completa con el origen de `VITE_API_URL` |
| `modules/configuracion/services/` | `configuracion.service.js` (obtener, actualizar, logo) y `metodosPago.service.js` |
| `modules/configuracion/pages/ConfiguracionPage.jsx` | La página con las 5 pestañas |
| `modules/configuracion/components/TabFormulario/` | Estructura común de cada pestaña: `fieldset` (solo lectura), Guardar/Descartar y aviso de cambios. También trae los estilos `.config-seccion` |
| `…/NegocioTab`, `ComprobantesTab`, `CajaTab`, `MetodosPagoTab` | Una pestaña cada uno |
| `…/MetodoPagoModal`, `LineaHorarioCaja` | Modal de métodos de pago y línea del horario de caja |
| `components/AparienciaAjustes/` | Tema y tamaño de letra; se usa en Configuración y en Mi perfil |
| `modules/dashboard/components/Bienvenida`, `PrimerosPasos`, `AccesosRapidos` | El inicio |

## Página de configuración (`/configuracion`)
- **Permisos:**
  - Para entrar: `configuracion.ver`.
  - Sin `configuracion.editar` todo está en **solo lectura**: un `<fieldset disabled>` deshabilita los campos, y los botones de guardar y del logo se esconden.
- **Pestañas:**
  - La activa va en la URL (`?tab=negocio|comprobantes|caja|metodos-pago|apariencia`).
  - Todas quedan montadas y solo se ocultan con `hidden`, así **los cambios sin guardar no se pierden** al cambiar de pestaña.
  - Cada formulario avisa con `onPendiente()` y la pestaña muestra un punto que late.
- **Guardar:** cada pestaña envía solo sus campos (`PUT /configuracion` es parcial). "Descartar" vuelve a los valores guardados.

| Pestaña | Detalle |
|---|---|
| Negocio | Nombre, propietario o razón social, NIT, régimen de IVA, contacto y página web (todo sale en el comprobante). El **logo se guarda al instante** con `ImageUpload` (en el comprobante sale si es PNG o JPG); los datos, con Guardar. El nombre y el logo se actualizan en todo el sistema sin recargar (`actualizarNegocio`) |
| Comprobantes | Prefijo, siguiente número (vista previa `RP-000125`), mensaje con contador, leyendas legales (una por renglón), formato tirilla o carta (`OptionCard`), IVA y stock mínimo por defecto |
| Caja | Monto inicial con `MoneyInput`, switches de apertura y cierre automáticos con sus horas (validación: apertura antes del cierre), `LineaHorarioCaja` y el switch **Pedidos a caja** |
| Métodos de pago | Switch al instante (efectivo bloqueado), flechas para el orden (intercambia con el vecino), modal para crear o editar |
| Apariencia | `AparienciaAjustes`: es del equipo, no del negocio (localStorage) |

## Componentes nuevos (`src/components/`)
| Componente | Uso |
|---|---|
| `Tabs` | `<Tabs pestanas={[{ id, etiqueta, icono, pendiente }]} activa={id} onCambiar={fn} />`. Se maneja con las flechas, Inicio y Fin. El indicador se mueve con `translateX` + `scaleX` (solo transform) |
| `MoneyInput` | Pesos sin centavos: se ve `$ 300.000` y `onChange` recibe `300000`. Con react-hook-form se usa con `Controller`. Tamaño `lg` para el POS |
| `ImageUpload` | `onSubir(archivo, alProgresar)` y `onQuitar()` devuelven promesas. Valida tipo y tamaño antes de enviar, muestra la vista previa local mientras sube y una barra de progreso. Forma `cuadrada` o `redonda` (para avatares) |
| `OptionCard` | Radio con forma de tarjeta, con ilustración opcional. Funciona con `register()` o con `checked`/`onChange` |

### Cambio en `axiosClient`
Se quitó el `Content-Type: application/json` fijo. Con ese encabezado, axios **convertía el `FormData` en JSON** y el archivo nunca llegaba al servidor. Ahora axios pone `application/json` para objetos y `multipart/form-data` (con su boundary) para `FormData`.

## Inicio (`/`)
- **Bienvenida:** saludo según la hora de Bogotá ("Buenas noches, Carlos"), negocio con su logo, fecha y reloj (se actualiza cada 15 s).
- **Accesos rápidos:** tarjetas filtradas por permisos. Los módulos futuros salen con "Pronto".
- **Primeros pasos** (solo con `configuracion.ver`): se marcan solos y desaparecen cuando todo está listo.
  | Paso | Se marca cuando… |
  |---|---|
  | Datos del negocio | Hay NIT y dirección |
  | Logo | Hay logo |
  | Comprobante de venta | El mensaje del pie ya no es el que viene por defecto |
  | Métodos de pago | Se editó, desactivó o agregó alguno |
  | Usuarios (con `administracion.usuarios.ver`) | Hay más de un usuario |
- **Estado del sistema:** igual que antes.

## Pruebas manuales
1. **Configuración → Negocio:**
   - Cambia el nombre y verás un punto en la pestaña.
   - Guarda: el nombre cambia en el sidebar y en el título del navegador.
   - Sube un logo arrastrándolo: aparece en el sidebar, el inicio y el login.
   - Intenta con un PDF: debe salir "Solo se permiten imágenes PNG, JPG o WEBP".
2. **Comprobantes:**
   - Prefijo `rp` y número 125: la vista previa muestra `RP-000125`.
   - IVA 150: debe salir "Debe estar entre 0 y 100".
3. **Caja:**
   - Escribe 450000 y verás `450.000`.
   - Pon la apertura a las 21:00: debe salir "Debe ser antes de la hora de cierre".
4. **Métodos de pago:**
   - El switch de Efectivo está bloqueado.
   - Sube Nequi, desactiva Daviplata y agrega "QR Bancolombia".
5. **Apariencia:** tema claro y letra grande. Recarga y se mantienen.
6. **Inicio:** "Primeros pasos" va marcando lo que hiciste.
7. **Vendedor:**
   - No ve Configuración en el menú y `/configuracion` da 403.
   - No ve "Primeros pasos".
   - En Mi perfil sí tiene Apariencia.
