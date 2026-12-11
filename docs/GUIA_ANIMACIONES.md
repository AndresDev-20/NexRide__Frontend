# Guía de animaciones

El sistema debe sentirse vivo y profesional, sin volverse lento ni marear.

## Reglas
1. **Solo se anima `transform` y `opacity`.** Son las propiedades que el navegador mueve con la tarjeta gráfica y no recalculan el diseño. Excepciones puntuales y cortas: colores, sombras y bordes en hover; el ancho del sidebar al colapsar.
2. **Duraciones y curvas desde tokens:**
   - Duraciones: `--duration-fast` (150 ms), `--duration-base` (250 ms) y `--duration-slow` (400 ms).
   - Curvas: `--ease-out` (entra rápido y frena), `--ease-in-out` y `--ease-spring` (con un pequeño rebote).
3. **Los keyframes compartidos** van en `src/styles/animations.css`. Un componente solo crea keyframes propios si son únicos de él (por ejemplo, la moto del login).
4. **Los estados se controlan con modificadores BEM:** `toast--leaving`, `modal--closing`, `login-moto--error`.
5. **`prefers-reduced-motion`:** si el usuario lo tiene activo, `animations.css` reduce todas las animaciones a 1 ms. `useContador` también salta directo al número final.
6. **Fill mode `backwards`, no `both`, en contenedores grandes:** al terminar, la animación no deja un `transform` aplicado. Si lo dejara, rompería los elementos `position: fixed` que estén adentro.

## Keyframes disponibles (`animations.css`)

| Nombre | Efecto | Dónde se usa |
|---|---|---|
| `fade-in` / `fade-out` | Aparece o desaparece | Fondo del modal, estados vacíos |
| `slide-up` / `slide-down` | Sube o baja 12 px y aparece | Cambio de página, errores de campo, toast en móvil |
| `slide-in-right` / `slide-out-right` | Entra o sale por la derecha | Toasts en escritorio |
| `sheet-up` | Sube desde abajo | Modal en móvil |
| `scale-in` | Escala de 0,94 a 1 | Modal en tablet o escritorio, botón limpiar |
| `bounce-in` | Aparece con rebote | Ícono del ConfirmDialog, 404 |
| `shimmer` | Brillo que recorre el bloque | Skeleton |
| `pulse` / `pulse-ring` | Latido / anillo que se expande | Badge con `pulso` (stock bajo, vencidos) |
| `spin` | Giro | Loader, spinner del botón |
| `shake` | Sacudida lateral | Formulario con error (login en la Fase 1) |
| `progress-shrink` | Barra que se encoge | Tiempo restante del toast |

### Cascada
Para que una lista aparezca fila por fila, agrega la clase `cascade-item` y la variable `--stagger-index`:
```jsx
<li className="cascade-item" style={{ '--stagger-index': indice }}>…</li>
```
Cada elemento espera 40 ms más que el anterior, hasta un máximo de 12, para que listas largas no tarden. `Table` ya lo hace con sus filas.

## Animaciones ya construidas
- **Cambio de página:** el `<main>` del DashboardLayout usa la ruta como `key`, así que cada página nueva entra con `slide-up`.
- **Botones:** se encogen un poco al presionarlos (`scale(0.97)`). El primario brilla en hover.
- **Modal:** escala al abrir y se desvanece al cerrar. Se desmonta cuando termina la animación de salida.
- **Toast:** entra deslizando, tiene barra de tiempo y sale deslizando.
- **Switch:** el círculo se desliza con rebote y se estira al presionar.
- **Checkbox:** el check aparece con rebote.
- **Sidebar:** el ancho se anima al colapsar; el ítem activo tiene una barra cian que brilla; los íconos crecen en hover.
  - **Grupos:** la flecha gira con rebote al abrir; la línea guía se dibuja de arriba a abajo (`scaleY`); las opciones entran en cascada desde la izquierda; el punto de la opción activa brilla. El ícono del grupo se inclina en hover.
  - **Ventanita del menú colapsado:** aparece escalando desde el ícono.
- **ThemeToggle (sol/luna):** los íconos giran y se cruzan.
- **Campana de alertas:** se balancea desde arriba cuando llega algo nuevo (`campana-timbre`), el número entra con rebote, y con críticas sin leer salen ondas rojas (`campana-onda`) y se mueve cada 4 s (`campana-recordar`).
- **Bandeja de alertas:** hoja que sube en móvil y ventana que baja y escala en tablet o computador; las alertas entran en cascada, las críticas laten y el check de "Todo en orden" se dibuja (única excepción: `stroke-dashoffset`, pequeño y una sola vez).
- **StatCard:** el número cuenta desde 0 hasta el valor (`useContador`).
- **Skeleton:** brillo que recorre el bloque.

## La moto del login (`modules/auth/components/LoginMoto/`)
Es un SVG propio y tiene sus keyframes en `LoginMoto.css`, porque son únicos de ella.

**Grupos del dibujo.** Están separados para que los movimientos no se pisen:
```
bike-move   → avanzar, salir disparada o chocar (translate)
 └ bike-tilt  → caballito (rotate sobre la rueda trasera)
    └ bike    → vibración del motor (translateY)
       └ spokes → rayos de cada rueda (rotate)
```
- Los grupos usan `transform-box: view-box` y `transform-origin` en coordenadas del dibujo. Por ejemplo, `110px 196px` es el punto donde la rueda trasera toca el piso.

**Velocidad por estado.** Cada estado cambia la velocidad con variables:
- `--moto-rueda`: duración de una vuelta de rueda.
- `--moto-carretera`: duración del desplazamiento de las rayas.
- `--moto-vibracion`: duración de la vibración del motor.

| Estado | Rueda | Carretera | Extras |
|---|---|---|---|
| `idle` | 2,4 s | 3 s | Vibración suave y faro que titila |
| `typing` | 0,8 s | 1,2 s | Humo del exhosto (`moto-humo`) |
| `loading` | 0,25 s | 0,35 s | Avanza 14 px, levanta un poco el frente y salen líneas de velocidad (`moto-rafaga`) |
| `success` | 0,15 s | 0,25 s | `moto-caballito` (-24°) + `moto-salir` (560 px) + `moto-estela`, en 1,4 s |
| `error` | 1,6 s | 6 s | `moto-choque` (derrapa, golpea y rebota) + `moto-cono` (aparece y cae) + `moto-chispas`, en 2 s |

**Detalles de la implementación**
- La carretera es un bucle: las rayas están cada 100 unidades y la animación las mueve exactamente 100, así no se nota el corte.
- **Con `prefers-reduced-motion`:**
  - Todo queda quieto.
  - En el error, la moto se atenúa.
  - En el éxito, la moto se desvanece.
- **El formulario** tiembla con `shake` a los 0,8 s del error, justo cuando la moto golpea el cono.

## Otras animaciones de la Fase 1
- **Dropdown del usuario:** escala desde la esquina (`scale-in` con `--ease-spring`).
- **Medidor de fuerza de la contraseña:** cada barra se llena con `scaleX`.
- **Matriz de permisos:**
  - Los módulos aparecen en cascada.
  - El borde se ilumina cuando el módulo tiene permisos marcados.
- **Barra de guardar del rol:** entra con `slide-up`, y el punto de "cambios sin guardar" late con `pulse`.
- **Avatar de Mi perfil:** entra con `bounce-in`.

## Animaciones de la Fase 3 (inventario)
- **Stepper:** la barra de progreso avanza con `transform` y el círculo del paso actual crece con `--ease-spring`.
- **Pasos del formulario de producto:** cada paso entra con `slide-up`; la alerta de precio menor al costo tiembla (`shake`).
- **LectorCodigo:** el punto late (`pulse`) mientras espera; con un código que no existe la caja tiembla (`shake`), y el aviso de éxito se desvanece (`fade-out`).
- **Stock bajo:** la insignia `EstadoStock` usa `Badge` con `pulso`.
- **Categorías:** los grupos del árbol entran en cascada (`cascade-item`).

## Animaciones de la Fase 4 (compras)
- **CheckExito:** la capa aparece (`fade-in`), la caja escala (`scale-in`), el círculo del check rebota (`bounce-in`) y el texto sube (`slide-up`). Se usa al registrar una compra.
- **Líneas de la compra:** cada producto agregado entra con `slide-up`; la alerta de margen bajo tiembla (`shake`).
- **Total de la compra:** cuenta animado con `useContador`.
- **ProgresoPago:** la barra se llena con `scaleX` desde la izquierda.
- **Semáforo vencida:** la insignia late (`Badge` con `pulso`).
- **Tarjetas de cuentas por pagar:** suben un poco al pasar el mouse (`translateY`).
- **Saldo de la cuenta:** entra con `bounce-in`. El aviso de "no se pudo anular" tiembla al aparecer.

## Animaciones de la Fase 5 (caja)
- **Apertura de caja** (`CajaCerrada`):
  - El cajón se desliza hacia afuera (`translateY` con `--ease-spring`).
  - Salen tres billetes, uno tras otro (`transition-delay`).
  - La pantalla de la registradora rebota (`bounce-in`) mostrando el monto.
  - El título "¡Caja abierta!" sube (`slide-up`).
- **Diferencia del arqueo:** la versión grande entra con `scale-in` y vuelve a animarse cuando pasa de faltar a sobrar.
- **Contador de dinero:** los botones se encogen al tocarlos (`scale(0.92)`) y la fila con valor se resalta.
- **Aviso de turno por confirmar:** entra con `slide-up`.
- **Turno abierto en la tabla de turnos:** insignia que late.
- **Caja de hoy (inicio):** efectivo esperado con `useContador`.

## Animaciones del punto de venta (Fase 5)
- **Check de venta:** `CheckExito` al registrar, con el cambio.
- **Cambio en grande:** en el cobro y en la venta exitosa entra con `bounce-in`; se repite cada vez que cambia el valor.
- **Carrito:**
  - Cada línea nueva baja con `slide-down`; las líneas sin stock se ponen rojas.
  - El total cuenta con `useContador`.
- **Buscador:**
  - Los resultados entran en cascada (`cascade-item`).
  - Las tarjetas suben al pasar el mouse y se encogen al tocarlas.
  - El campo tiembla (`shake`) si el código no existe.
- **Bienvenida del punto de venta:** el ícono del escáner late (`pulse`).
- **Carrito en celular:** sube como panel (`translateY`).
- **Billetes rápidos y +/−:** se encogen al tocarlos (`scale`).

## Animaciones del dashboard
- **Indicadores:** entran en cascada (`slide-up` con retrasos de 60 ms) y los números cuentan con `useContador`.
- **Gráficas:** recharts dibuja las áreas, barras y la dona al cargar (≈1 s). El total de la dona aparece con `scale-in`. Con `prefers-reduced-motion` no animan (`sinAnimacion()` en `utils/graficas.js`).
- **Rankings:** cada barra se llena con `scaleX`, una tras otra.
- **Tarjetas de gráficas:** suben al cargar (`slide-up`), en orden.
- **Actualizando:** el ícono de la barra gira (`spin`) mientras se piden los datos.
- **Selector de periodo (2026-12-09):** la píldora de la opción escogida se desliza con `translateX` y `--ease-spring`.
- **Indicadores con minigráfica:** el % entra con `bounce-in`; al pasar el mouse la tarjeta sube 4 px y aparece un brillo de su color (opacidad). Si hay algo vencido o agotado, un anillo sale del ícono (`pulse-ring`).
- **Dona:** gira un cuarto de vuelta y crece al aparecer (`dona-entrar`, solo `transform` y `opacity`).
- **Cambio de periodo:** el contenido se atenúa (opacidad 0,6) mientras llegan los datos y luego las animaciones de entrada se repiten.

## Próximas (según el plan)
- **Fase 9:** contadores y alertas que pulsan en el dashboard.
