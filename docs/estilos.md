<!-- Copia de .claude/skills/serrano-estilos/SKILL.md. -->

# Estilos de Serrano Inmobiliaria

Regla de oro: **no se crean estilos nuevos.** Todo se arma con lo que ya existe. Si algo no existe, primero se
revisa si una pieza existente sirve con otra variante; solo si no, se agrega **en un solo lugar** (el token en
`app/globals.css` o el componente en `components/ui` / `components/site/blocks.tsx`) y se documenta aquí.

Proyecto: Next.js + Tailwind v4 + shadcn/ui (base-ui, **estilo Nova** / `base-nova`) en `WEB/serrano-web`. Los tamaños, radios y espaciados son los de la biblioteca shadcn Nova; los colores y las fuentes son los de Serrano. Antes de escribir código de Next.js,
lee la guía correspondiente en `node_modules/next/dist/docs/` (esta versión tiene cambios incompatibles).

## Dónde vive cada cosa (fuentes de verdad)

| Qué | Archivo |
|---|---|
| Colores, radios, escala tipográfica, movimiento, foco | `app/globals.css` |
| Botón, campo (`Input`, `Select`, `PhoneInput`), insignia, tarjeta, casilla, deslizador, panel lateral, diálogo, menú (`dropdown-menu`), selector (`select`), tooltip (`tooltip`) | `components/ui/*` |
| Idioma y moneda (botón de arriba) | `components/site/language-menu.tsx` |
| Contenedor, etiqueta de sección, cabecera de sección, lista con ✓, dato, franja oscura | `components/site/blocks.tsx` |
| Tarjetas de inmueble y proyecto, datos en línea | `components/site/cards.tsx` |
| Cabecera y pie del sitio | `components/site/site-header.tsx`, `site-footer.tsx` |
| Marco de la plataforma (menú lateral, banner de inicio) | `components/platform/shell.tsx`, `home-new.tsx` |
| Diseño de referencia | Claude Design (https://claude.ai/code/artifact/180ea13b-6211-4707-a1d3-fea924ccda19) |

## Color (solo tokens; nunca un hex nuevo)

Paleta: negro principal, plata secundaria y gris para el texto. No hay color de acento: la jerarquía se hace
con negro, gris y bordes. Las únicas excepciones son el azul claro `info` (estados que esperan una respuesta) y el amarillo `warning` (pendiente de la persona para terminar el proceso).

| Token / clase | Valor | Uso |
|---|---|---|
| `background` | #ffffff | Fondo de toda página (siempre blanco) |
| `foreground` | #2a2d30 | Texto base (gris 800, no negro puro) |
| `primary` | #1a1c1e | Botón principal, fondos oscuros |
| `secondary` | #6e747a | Insignia "Usado", texto deshabilitado |
| `muted` / `muted-foreground` | #f1f3f4 / #50555a | Fondos suaves / texto secundario |
| `accent` / `accent-foreground` | #eef0f2 / #3c4044 | Insignia clara, fondo de selección |
| `border` | #d5d9dd | Bordes de tarjetas y separadores |
| `input` | #6e747a | Borde de campos y botones de contorno |
| `ring` | #7d848b | Anillo de foco |
| `destructive` | #9f1d14 | Errores |
| `destructive-on-dark` | #ffa39b | Texto del mensaje de error sobre franjas oscuras (sin contenedor, como en el registro) |
| `success` / `success-soft` | #1f4d38 / #dceae3 | Proyectos, marcas ✓, éxito |
| `silver` | #9fa5ab | Borde de la insignia clara |
| `info` / `info-soft` | #1e4d8f / #e0edff | Único tono azul: estado que espera respuesta de la persona (insignia `info`, p. ej. "Contraoferta recibida") |
| `warning` / `warning-soft` | #6b4200 / #ffefb8 | Amarillo: la persona tiene algo pendiente para poder terminar el proceso (insignia `warning`, p. ej. seguro "Pendiente": elegir una opción) |

### Solo tema claro

El sitio y la plataforma son **solo claros**: no hay modo oscuro ni botón para cambiarlo, y no se escriben variantes `dark:`. Las zonas oscuras (héroes, franjas, menú lateral, buscador de la portada) llevan `on-dark`.

El texto sobre fondos oscuros usa los grises ya presentes: `#e4e7ea` (texto), `#e3e6e9` (etiquetas), `#f1f3f4` (listas), `#d5d9dd`.

## Tipografía

- Titulares (`h1`–`h4`, `font-heading`): **Source Serif 4**, peso 600, interlineado 1,15. Ya vienen así por
  `globals.css`: no se vuelve a declarar la familia.
- Texto: **Inter**. Base del sitio **15 px**, interlineado 1,6.
- Escala (en `@theme` de `globals.css`): `text-sm` 14 · `text-base` 15 · `text-lg` 17 · `text-xl` 18 ·
  `text-2xl` 21 · `text-3xl` 26 · `text-4xl` 31 · `text-5xl` 40. `text-xs` 12 solo para datos mínimos.
- Tamaños sueltos que ya existen y se pueden reusar: `text-[14px]` (texto pequeño), `text-[17px]`,
  `text-[19px]`, `text-[22px]`, `text-[24px]` (título de tarjeta o de franja), `text-[28px]` (cifras),
  y `clamp(...)` en los títulos de sección y de portada. No se agregan tamaños nuevos: se usa el más cercano.
- Etiqueta de sección: componente `Eyebrow` (mayúsculas, espaciado 0,06 em, gris).
- Texto secundario en `text-muted-foreground`; nunca más claro.

## Forma, espacio y diseño

- **Radios (Nova, `--radius` 10 px):** botones, campos y menús `rounded-lg` (10 px); tarjetas `rounded-xl` (14 px); franjas y banners
  `rounded-2xl`; insignias en píldora (`rounded-4xl`); el banner de bienvenida de la plataforma usa 18 px (medida del diseño).
- **Bordes:** tarjetas y paneles de Nova con anillo fino `ring-1 ring-foreground/10` (sin sombra); campos `border border-input`; menús y listas desplegables `ring-1 ring-foreground/10` + `shadow-md`.
- **Contenedor:** siempre `Container` (`max-w-[1440px]`, `px-5` y `md:px-8`): las mismas líneas izquierda y
  derecha en todo el sitio. No se crean otros anchos.
- **Cabecera:** fija arriba (`sticky top-0`), fondo `background`, línea inferior de 1 px; a la derecha, idioma y moneda.
- **Tarjeta:** `Card` de Nova con `p-4` y `gap-4` (las de inmueble y proyecto siguen con `p-8`/`gap-5`); tarjetas de inmueble con imagen de 230 px de alto, datos separados por línea fina
  (`Meta`).
- **Íconos:** solo `lucide-react`, 16 px dentro de texto y 20–22 px sueltos. No emojis.
- **Iconografía de estado:** insignias `Badge` (brand · secondary · success · info · warning · default), siempre con texto.

## Componentes (usar estos, con sus variantes)

- **`Button` / `buttonVariants`:** variantes `default` · `outline` · `secondary` · `ghost` · `destructive` · `link`; tamaños
  `xs` (24 px) · `sm` (28) · `default` (32) · `lg` (36) · `icon` (32) · `icon-xs/sm/lg`. Texto 14/500, radio 10. Sobre `on-dark` se invierten solos. Para enlaces con aspecto de
  botón: `<Link className={buttonVariants({ variant: "outline" })}>`.
- **`Input`, `Select`, `PhoneInput`, `Label`, `Field`:** alto 32 px, texto 14, borde `input`, hover con borde `primary`, foco con borde `ring` y halo de 3 px,
  error con `aria-invalid`. Etiqueta siempre visible sobre el campo. **Campos obligatorios: sin asterisco** (no se marcan). **Solo los opcionales** llevan `(opcional)` al final de la etiqueta, en tipografía regular y `text-muted-foreground` (menos peso que la etiqueta): en `Field` basta con terminar el texto en `(opcional)`; fuera de `Field` usa `<Opcional />` de `components/platform/parts.tsx`. No se usa `hint="Es opcional."`. `Select` envuelve el `Select` de shadcn (lista desplegable propia, no la nativa). `PhoneInput` lleva indicativo + bandera (al elegir muestra solo bandera e indicativo) y se usa en **todo** campo de teléfono.
- **Formularios compactos:** la etiqueta (14/500) va a 4 px del campo (`Field` ya lo trae: no se agrega otro espacio), los campos van en rejilla de 3 columnas en computador y una en celular, y las secciones se separan con una línea fina y un título serif `text-lg`. Los pasos van en una sola línea con el componente `Pasos` (`components/platform/pasos.tsx`; en el administrador, `asistente.tsx`). Sección, opciones en línea, ayuda, valor calculado y resumen salen de `components/platform/formulario.tsx` (`Seccion`, `Segmentado`, `Ayuda`, `Valor`, `Resumen`, `Datos`, `g2`, `g3`). Así son crear inmueble o proyecto, hacer una oferta y comprar en un proyecto. También los usan la solicitud de crédito y la de seguro, agendar visita, proponer hora, los pagos (1 %, 10 % y saldo), mi perfil, las contraofertas y desistir: todo formulario nuevo de la plataforma va así. `Campo` y `FechaNacimiento` en `campos.tsx`, y `Opciones` en `formulario.tsx` para las que llevan una línea de explicación. Con más de 5 pasos, `Pasos` muestra todos los nombres solo si caben. En el administrador, lo mismo sale de `components/panel/formulario.tsx` (`Seccion`, `Filas`, `g2`, `g3`) y las ventanas usan la clase `rejilla-ventana`.
- **Menús y desplegables:** `DropdownMenu` y `Select` de shadcn; los menús con `<details>` usan el mismo estilo de lista (`rounded-lg bg-popover p-1 ring-1 ring-foreground/10 shadow-md`, ítems `rounded-md`, hover `bg-accent`).
- **Tooltip:** siempre el de la biblioteca (`Tip` en `components/ui/tooltip.tsx`, retardo 300 ms desde el `TooltipProvider` del layout). No se usan `title=` nativos. Los botones solo de ícono llevan `Tip` + `aria-label`.
- **`Card`, `CardHeader`, `CardTitle`, `CardDescription`, …:** título en serif, anillo fino de Nova.
- **Tarjetas que se pueden pulsar:** siempre con hover (borde/fondo que cambia), press (baja 1 px, fondo más marcado) y `cursor-pointer`; la tarjeta completa es el objetivo (los botones internos detienen la propagación). Ejemplos: solicitudes de la agenda, tarjetas de Mis publicaciones, filas de notificaciones.
- **`Badge`:** `brand` · `secondary` · `success` · `info` · `warning` · `default`. El negro (`default`) no se usa en etiquetas, porque se confunde con los botones: "Destacado", "Cambios solicitados" y similares van en `info`.
- **`Checkbox`, `Slider`, `Sheet`:** los de `components/ui`.
- **Confirmaciones (decisiones que no se deshacen):** `ConfirmDialog` (`components/platform/confirm-dialog.tsx`): pregunta, consecuencia, datos en `Rows`, primero el botón que no cambia nada; en móvil sale desde abajo.
- **Etapas de una oferta:** `FlujoOferta`: solo la etapa en curso abierta; las demás en `<details>` "Qué hace cada parte" (44 px en móvil).
- **Card de oferta (compra y venta):** `OfertaCard` (`components/platform/oferta-card.tsx`): foto o iniciales; estado; nombre con el tipo debajo y el valor al lado; abajo la etapa y el vencimiento (cerradas: fecha de cierre); botón al frente, **Continuar** si a la persona le toca hacer algo y **Ver** si no. En móvil se apila (foto de 160 px, sin iniciales, botón a todo el ancho).
- **Estados:** siempre **una palabra**. Ofertas con `EstadoBadge` (Enviada, Nueva, Contraoferta, Aceptada, Rechazada, Vencida, Comprada, Vendida); publicaciones con `estadoPublicacion` de `lib/ofertas.ts` (Borrador, Validación, Ajustes, Contrato, Publicado, Oculta, Rechazado). La etapa va como texto en la tarjeta, no en la insignia.
- **Bloques del sitio:** `Container`, `Eyebrow`, `SectionHead`, `CheckList`, `StatCard`, `AccountBand`,
  `PropertyCard`, `ProjectCard`, `Meta`.

## Piezas del sitio público (diciembre 2026)

- **Campo sobre oscuro:** `campoOscuro` (de `components/ui/input.tsx`) para `Input` y `Select` sobre foto o franja oscura.
- **Tarjetas de inmueble y proyecto:** texto compacto (título `text-xl`, precio `text-[19px]`, datos `text-sm` sin líneas, `p-4`), corazón (`Favorito`), tres fotos con flechas y puntos (`FotosCard`) y toda la tarjeta abre la ficha. No llevan insignia "Destacado".
- **Preguntas frecuentes:** `<Faq sueltas />` (cada pregunta en su recuadro, una abierta a la vez).
- **Filtros de usados y de proyectos (la misma barra):** `FilterBar`, `FiltrosActivos` y `Chip` (`filter-bar.tsx`); los filtros viven en la URL (`lib/filtros.ts`).
- **Cotizadores:** `components/site/cotizadores.tsx` (marco de franja oscura y resultado en tarjeta blanca), `cotizador-campos.tsx` (campos y errores), `cotizador-credito.tsx` y `cotizador-seguro.tsx`. En la oferta, el simulador abre en ventana: `components/platform/simular-credito.tsx`, con las mismas condiciones (`condicionesCredito` en `lib/creditos.ts`).

## Estados, accesibilidad y movimiento

- **Foco visible:** anillo de 3 px separado 3 px (`:focus-visible` ya está en `globals.css`); sobre oscuro,
  claro (#e3e6e9). Nunca se quita sin reemplazo.
- **Estados mínimos:** hover, foco, pressed (baja 1 px), deshabilitado (50 % de opacidad, sin puntero), error.
- **Contraste mínimo WCAG AA en todo el sitio:** texto normal 4,5:1, texto grande (≥24 px, o ≥18,66 px en negrita) y bordes/íconos de controles 3:1. Se prefiere `muted-foreground` para texto secundario; nada de grises más claros ni `opacity` sobre texto. Se comprueba revisando las pantallas.
- **Táctil:** objetivos de al menos 44 px (el botón amplía su área con un `::after`).
- El estado nunca va solo en color: lleva texto, marca ✓ o ícono. Los errores van en texto bajo el campo.
- **Movimiento:** solo `transform` y opacidad; tokens `--m-in` 150 ms, `--m-out` 120, `--m-press` 90,
  `--m-image` 400, `--m-image-hover` 600, curvas `--ease` y `--ease-enter`. Clases ya hechas: `.lift`
  (tarjeta que sube 2 px; también en las tarjetas pulsables de la plataforma), `.photo-zoom` (la foto se acerca 3 %), `.hero-enter`, `.hero-bg`. Microinteracciones de la plataforma: `.page-in` (fundido al cambiar de pantalla, en `app/template.tsx`), `.stagger` (el contenido sube en cascada, 8 px, máx. 8 bloques), `.step-in` (cambio de paso de un asistente, con `key` por paso), `.pop-in` (marca de listo con rebote) e `.icon-turn` (el ícono gira un poco al pasar el puntero). En el sitio público, `Reveal` (incluye pasos `ol.grid > li`, que entran desde la izquierda con desfase de 130 ms) (`components/site/reveal.tsx`) hace aparecer secciones y tarjetas al llegar a la pantalla (10 px, una vez, sin dejar capas); las animaciones de entrada usan fill-mode `backwards`, nunca `both`, para que los menús desplegables no queden tapados. Con
  `prefers-reduced-motion` se eliminan los movimientos.
- Menús sencillos: `<details data-autoclose>` (los cierra `AutoCloseMenus` al pulsar fuera o con Escape).

## Plataforma (sesión iniciada)

- Menú lateral siempre abierto en escritorio; en pantallas chicas se abre desde el botón de menú.
  Fondo `linear-gradient(180deg, #0b0c0d, #1a1c1e 45%, #2a2d30)`.
- Barra de arriba (escritorio): solo idioma alineado a la derecha, sin línea divisoria; en móvil van en la cabecera.
- Banner de bienvenida: alto mínimo 210 px, relleno 36 × 44, radio 18, campana arriba a la derecha y la
  ilustración de la casa a la derecha (solo desde 1024 px).

## Antes de dar algo por terminado

1. ¿Usé solo tokens y clases de la escala? Si escribí un hex, un tamaño o un radio nuevo, lo reemplazo.
2. ¿Reutilicé un componente existente en vez de copiar sus clases?
3. ¿Se ve bien a 1440, 768 y 390 px, sin desborde horizontal?
4. ¿Se puede usar solo con teclado y el foco se ve?
5. ¿Tiene estados de cargando, vacío y error si muestra datos?
6. Si agregué un estilo realmente nuevo, ¿lo dejé en `globals.css` o en `components/ui` y lo anoté aquí?
