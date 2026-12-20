# Serrano Inmobiliaria · sitio web y plataforma

Sitio público y plataforma de clientes. **Es un prototipo de interfaz funcional: no tiene servidor, base de datos ni autenticación real.** Antes de tomar decisiones de desarrollo, lea [Qué es demostración y qué falta](docs/demo-y-pendientes.md).

## Tecnología

- Next.js 16.4 (App Router) con exportación estática (`output: "export"`, `trailingSlash`) · React 19 · TypeScript
- Tailwind CSS v4 · shadcn/ui sobre Base UI · íconos `lucide-react`
- pnpm

> Esta versión de Next.js tiene cambios incompatibles con versiones anteriores. Consulte `node_modules/next/dist/docs/` antes de escribir código (ver `AGENTS.md`).

## Cómo ejecutarlo

Requiere Node.js y pnpm (probado con Node 26 y pnpm 12).

```bash
pnpm install
pnpm dev          # desarrollo en http://localhost:3000
pnpm build        # genera el sitio estático en out/
node ver-sitio.mjs   # sirve out/ en http://localhost:4173
```

En Windows, `ver-sitio.bat` compila (si hace falta) y abre el sitio.

Antes de entregar cambios:

```bash
pnpm typecheck
pnpm lint
pnpm build
```

### Variables de entorno (opcionales)

| Variable | Para qué | Sin ella |
| --- | --- | --- |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | reCAPTCHA v2 en el registro | Casilla de prueba que no protege nada |
| `NEXT_PUBLIC_SITE_URL` | Direcciones dentro de las plantillas de correo | `https://serrano-inmobiliaria.com` |

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `app/` | Rutas. El sitio público en la raíz; la plataforma en `app/plataforma/` |
| `components/site/` | Componentes del sitio público (cabecera, fichas, cotizadores, chat) |
| `components/platform/` | Pantallas de la plataforma (ofertas, cierre, créditos, seguros, publicar) |
| `components/ui/` | Componentes base (botón, campos, diálogo…) |
| `lib/` | Datos de ejemplo, reglas y estado local |
| `public/` | Fotos, logos y bancos |

### Secciones principales

| Sección | Ruta |
| --- | --- |
| Inicio | `/` |
| Proyectos | `/proyectos` |
| Usados (la ruta conserva el nombre `ventas`) | `/ventas` |
| Créditos | `/financiacion` |
| Seguros | `/proteccion` |
| Ayuda | `/ayuda` |
| Plataforma | `/plataforma` |

El inicio de sesión y el registro se abren en una ventana (`components/site/access-modal.tsx`): cualquier enlace a `/acceso` la abre.

### Dónde cambiar cosas frecuentes

| Qué | Archivo |
| --- | --- |
| Menú y pie | `lib/nav.ts` |
| Inmuebles y proyectos de ejemplo | `lib/data.ts` |
| Preguntas y opciones del chat | `lib/chat-guion.ts` |
| Tasas y mínimos de los cotizadores | `components/site/cotizador-credito.tsx`, `cotizador-seguro.tsx` |
| Textos legales | `lib/legal.ts` |
| Plantillas de correo | `lib/emails.ts` |
| Colores y tipografía | `app/globals.css` |

## Diseño y documentos

- [Guía de estilos](docs/estilos.md): obligatoria para cualquier pantalla nueva.
- Diseño del sitio y la plataforma: https://claude.ai/artifact/3yJN9q1rWyb7sQFuHpUeWk
- Diseño de la vista de administrador (sin código todavía): https://claude.ai/artifact/X1FZK2Y7o5Fc4tJcRevGVS
- Guion del chat: https://claude.ai/artifact/J7bwA6xWx5Exhj5CTywvG5

Los enlaces de diseño y del guion son privados: pida acceso al equipo de Serrano.
