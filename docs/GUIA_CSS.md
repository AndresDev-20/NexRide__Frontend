# Guía de CSS

NexRide usa **CSS puro con BEM**, **mobile-first** y **variables CSS**. No usamos Tailwind ni librerías de componentes.

## 1. Archivos globales (`src/styles/`)

`index.css` los importa en este orden:

| Archivo | Qué tiene |
|---|---|
| `variables.css` | Tokens: paleta de marca, espacios, radios, fuentes, z-index y tiempos de animación. |
| `themes.css` | Colores **semánticos** por tema: `[data-theme="dark"]` y `[data-theme="light"]`. |
| `reset.css` | Quita los estilos por defecto del navegador. |
| `base.css` | Tipografía, fondo, foco visible y scrollbar. |
| `animations.css` | Keyframes compartidos y `prefers-reduced-motion`. |
| `utilities.css` | Solo `.visually-hidden` y `.container`. |

## 2. Reglas de color
- En los componentes **solo** se usan los tokens semánticos `--color-*` de `themes.css`. Así el componente se ve bien en ambos temas sin escribir nada extra.
- Los tokens de paleta (`--nx-blue-500`, `--nx-cyan-400`…) se usan muy poco: solo cuando un color debe ser igual en los dos temas, como el sol amarillo del ThemeToggle.
- **Nunca** escribas un color suelto (`#fff`, `rgb(...)`) en el CSS de un componente.

| Token | Uso |
|---|---|
| `--color-bg` / `--color-bg-elevated` | Fondo de la página / de modales y sidebar |
| `--color-surface` / `--color-surface-hover` / `--color-surface-sunken` | Tarjetas / hover / campos de texto |
| `--color-border` / `--color-border-strong` | Bordes suaves / bordes de controles |
| `--color-text` / `--color-text-muted` / `--color-text-subtle` | Texto principal / secundario / ayudas |
| `--color-primary`, `--color-accent` (+ `-soft`) | Azul eléctrico y cian de la marca |
| `--color-success`, `--color-warning`, `--color-danger`, `--color-info` (+ `-soft`) | Estados |
| `--color-security` (+ `-soft`) | Morado de las acciones de seguridad en la auditoría |
| `--gradient-brand` | Degradado azul → cian (botón primario, elemento activo) |
| `--shadow-sm/md/lg`, `--shadow-glow` | Sombras y el brillo azul de la marca |

Identidad visual: fondo azul noche `#0A1024`, azul eléctrico `#2F6BFF`, cian `#22D3EE` y plata `#C7CDD8`. Fuentes: **Poppins** para títulos (`--font-heading`) e **Inter** para texto (`--font-body`).

## 3. Espacios, radios y tipografía
- **Espacios:** escala de 4 px. `--space-1` (4 px), `--space-2` (8 px), `--space-3` (12 px), `--space-4` (16 px)… hasta `--space-16`.
- **Radios:** `--radius-sm`, `-md`, `-lg`, `-xl` y `-full`.
- **Texto:** de `--text-xs` a `--text-4xl`, en `rem`.
- **Tamaño de letra configurable:** `ThemeContext` cambia `--font-scale` (0,875 / 1 / 1,125), y como todo está en `rem`, la app entera crece o se achica. Por eso **no uses `px` para tamaños de letra**.

## 4. BEM
```
bloque              .product-card
bloque__elemento    .product-card__price
bloque--modificador .product-card--agotado
```
- El bloque es el nombre del componente en kebab-case (`StatCard` → `.stat-card`).
- **No anides selectores** de otros bloques. Si hace falta ajustar un componente dentro de otro, usa un modificador o una clase del bloque padre (por ejemplo, `.login-page .card__body` solo en casos puntuales de páginas).
- Los estados se expresan con modificadores: `.button--loading`, `.sidebar--collapsed`, `.toast--leaving`.
- Para unir clases condicionales usa `cx()` de `utils/clases.js`:
  ```jsx
  className={cx('button', `button--${variante}`, cargando && 'button--loading')}
  ```

## 5. Mobile-first
Los estilos base son para celular. Luego se agregan media queries **hacia arriba**, siempre en este orden:

```css
/* Base: móvil (< 768px) */
.bloque { }

/* Tablet */
@media (min-width: 768px) { }

/* Laptop */
@media (min-width: 1024px) { }

/* Monitor */
@media (min-width: 1440px) { }
```

En JavaScript, para lógica (no para estilos), usa `useMediaQuery(BREAKPOINTS.laptop)`.

Patrones ya resueltos:
- **Tablas → tarjetas en móvil:** `Table` lo hace solo, usando `data-label`.
- **Modal → hoja inferior en móvil:** `Modal` lo hace solo.
- **Sidebar → drawer** por debajo de 1024 px.
- **Controles de 16 px** en móvil, para evitar el zoom automático de iOS.
- **Punto de venta:** usa `tamano="lg"` en Button y SearchBar para que sea cómodo con el dedo en tablet.

## 6. Temas
- `<html data-theme="dark">` o `"light"`. Lo maneja `ThemeContext` (`useTheme()`).
- Un script en `index.html` aplica el tema guardado **antes** de pintar, para que no parpadee.
- Si el usuario nunca eligió, se usa el tema del sistema operativo.

## 7. Crear un componente nuevo
1. Crea la carpeta `src/components/MiComponente/` con `MiComponente.jsx` y `MiComponente.css`.
2. En el `.jsx`, importa su CSS: `import './MiComponente.css';`.
3. Usa el bloque BEM `.mi-componente` y solo tokens.
4. Escríbelo mobile-first.
5. Agrégalo a `/dev/componentes` para verlo en ambos temas y en todos los tamaños.

## Container queries (cuando el ancho de la pantalla no sirve)
Hay componentes que en laptop quedan en una columna angosta, como `LineaCompra` junto al resumen. Ahí una media query no sirve, porque la pantalla es ancha pero la tarjeta no.
- El bloque se declara contenedor con `container-type: inline-size`.
- Luego se usa `@container (min-width: 40rem) { … }`, con el mismo orden mobile-first.
- Úsalo solo en estos casos; el resto sigue con los breakpoints de pantalla.
