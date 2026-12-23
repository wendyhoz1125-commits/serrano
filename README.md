# Serrano Inmobiliaria · sitio web y plataforma

Sitio público y plataforma de clientes de Serrano Inmobiliaria (Bucaramanga y su área metropolitana). El panel del equipo es otro proyecto: [`serrano-admin`](https://github.com/wendyhoz1125-commits/serrano-admin).

**Es un prototipo de interfaz funcional: no tiene servidor, base de datos ni autenticación real.** Antes de tomar decisiones de desarrollo, lea [Qué es demostración y qué falta](docs/demo-y-pendientes.md).

- [Cómo ejecutarlo](#cómo-ejecutarlo)
- [Estructura](#estructura)
- [Reglas de negocio](#reglas-de-negocio)
- [Registro de decisiones](#registro-de-decisiones)
- [Por confirmar](#por-confirmar)
- [Diferencias conocidas](#diferencias-conocidas)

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

### Cuentas de ejemplo

`propietario@ejemplo.com` y `constructora@ejemplo.com`, con cualquier contraseña de 8 o más caracteres. También se entra con un clic desde el aviso «Modo de prueba» de la ventana de ingreso. No use contraseñas reales. Qué ve cada una: [cuentas de ejemplo](docs/demo-y-pendientes.md#cuentas-de-ejemplo).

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

El inicio de sesión, el registro y recuperar la contraseña se hacen en una ventana (`components/site/access-modal.tsx`): cualquier enlace a `/acceso` o `/recuperar` la abre, también desde los correos. Al entrar o crear la cuenta se llega al inicio de la plataforma; solo si la persona estaba a mitad de una visita, un crédito o un seguro (`volver`), sigue con eso.

`/cuenta` y `/publicar` son direcciones antiguas: llevan a `/plataforma` y a `/plataforma/publicar`.

### Dónde cambiar cosas frecuentes

| Qué | Archivo |
| --- | --- |
| Menú y pie | `lib/nav.ts` |
| Inmuebles y proyectos de ejemplo | `lib/data.ts` |
| Preguntas y opciones del chat | `lib/chat-guion.ts` |
| Tasas y mínimos de los cotizadores | `lib/creditos.ts` (`condicionesCredito`), `components/site/cotizador-credito.tsx`, `cotizador-seguro.tsx` |
| Textos legales | `lib/legal.ts` |
| Plantillas de correo | `lib/emails.ts` |
| Notificaciones de ejemplo | `lib/notificaciones.ts` |
| Porcentajes de comisión, notaría, impuesto y registro | `lib/gastos.ts` |
| Plazos y vigencias | `lib/plazos.ts` |
| Colores y tipografía | `app/globals.css` |
| Datos con los que llegan llenas las solicitudes de crédito y de seguro | `inicial`, en `credit-wizard.tsx` y `seguro-wizard.tsx` |

### Formularios de la plataforma

Todos usan el mismo estilo compacto: hasta 3 columnas en computador y una en celular, secciones separadas por una línea fina y los pasos en una sola línea. Un formulario nuevo se arma con estas piezas, sin crear otras:

| Archivo | Qué trae |
| --- | --- |
| `components/platform/formulario.tsx` | Rejillas, secciones, opciones, ayudas, valores calculados y resumen |
| `components/platform/campos.tsx` | Campos y sus errores |
| `components/platform/pasos.tsx` | Línea de pasos |

El detalle está en la [guía de estilos](docs/estilos.md).

## Reglas de negocio

Resumen de lo que rige hoy. El paso a paso, con lo que ocurre cuando algo no se cumple, está en [Flujos de la plataforma](docs/flujos-plataforma.md). **Si una regla cambia, se actualizan los tres: este README, ese documento y el código.** Si también la aplica el equipo, además el README del administrador.

Los nombres de archivo sin carpeta están en `components/platform/`.

Los plazos en *días hábiles* no cuentan sábados, domingos ni festivos. La vigencia de ofertas y contraofertas, la mora y los avisos de vencimiento van en días calendario.

### Cuentas e identidad

| Regla | Código |
| --- | --- |
| Hay dos tipos de cuenta: propietario (persona natural o jurídica) y constructora. No hay cuentas de inmobiliaria | `lib/session.ts` |
| Con la misma cuenta se compra y se vende | `lib/identidad.ts` |
| Correo, celular y documento no se repiten entre cuentas | `lib/identidad.ts` |
| Los códigos vencen a los 10 minutos y se reenvían máximo 5 veces por hora | `lib/identidad.ts` |
| La identidad se valida al registrarse. Tras 3 intentos fallidos la revisa un asesor | `lib/identidad.ts` |
| La identidad debe estar vigente para publicar, ofertar y firmar | `components/site/access-modal.tsx` |

### Publicar

| Regla | Código |
| --- | --- |
| Solo hay venta: no hay arriendos. Se publica casa, apartamento, lote, local comercial, oficina o proyecto | `components/platform/crear-inmueble.tsx` |
| Solo publica el dueño, sin poder. En proyectos, el dueño es la constructora y firma su representante legal | `crear-inmueble.tsx`, `crear-proyecto.tsx`, `contrato-corretaje.tsx` |
| «Publicar proyecto» solo se le ofrece a la constructora | `components/platform/publicar-menu.tsx` |
| La publicación es automática: se validan los documentos, el dueño firma y se publica. El equipo solo ve excepciones | `lib/publicar.ts`, `lib/publicaciones.ts` |
| Una matrícula ya publicada bloquea el segundo anuncio | `lib/publicar.ts` |
| Hipoteca, patrimonio de familia y afectación a vivienda se publican. Embargo, demanda y extinción de dominio, no | `crear-inmueble.tsx` |
| Los datos de contacto salen de la cuenta: al crear o editar un inmueble o proyecto no se piden ni se muestran, y tampoco se pregunta por los propietarios | `crear-inmueble.tsx`, `crear-proyecto.tsx` |
| Siempre hay un asesor de Serrano a cargo: se asigna solo al publicar, por zona y menor carga. El dueño solo elige si atiende él las visitas | `crear-inmueble.tsx`, `contrato-corretaje.tsx` |
| Ajustes: los datos no coinciden al validar después de enviar, o el equipo pide otro documento. Al corregir se valida otra vez y se pasa a firmar | `lib/ofertas.ts`, `lib/publicaciones.ts` |
| Los documentos son obligatorios. Tras 2 rechazos se puede pedir un asesor | `crear-inmueble.tsx` |
| Las fotos son opcionales. La sesión con fotógrafo es gratis, no frena la publicación y solo se ofrece en Bucaramanga, Floridablanca, Girón y Piedecuesta. El dueño elige el día y la hora en la agenda del fotógrafo, igual que en las visitas, y queda reservada | `lib/fotos.ts` |
| El contrato de corretaje dura 6 meses, se firma en 5 días hábiles y avisa desde 30 días antes de vencer | `lib/publicar.ts`, `lib/publicaciones.ts` |
| Al crear se elige con o sin exclusividad, y así queda en el contrato: al firmar solo se muestra. La exclusividad no cambia la comisión ni el plazo: el inmueble sale destacado y no se puede vender por fuera | `components/platform/exclusividad.tsx` |
| Editar no exige firmar de nuevo, salvo si cambia la ubicación o la matrícula. Si el cambio no pasa, sigue en línea la versión anterior | `crear-inmueble.tsx`, `crear-proyecto.tsx` |
| Ocultar o retirar no cuesta, si no hay una oferta aceptada. Pide confirmar, y las visitas y ofertas abiertas se cierran solas con aviso a cada persona | `lib/publicaciones.ts` |

### Comisión y gastos

Todos los porcentajes salen de `lib/gastos.ts`.

| Concepto | Valor | Quién lo paga |
| --- | --- | --- |
| Comisión mínima, propietario | 5 % urbano · 3 % rural | Vendedor |
| Comisión mínima, constructora y proyectos | 3,33 % urbano · 2 % rural | Vendedor |
| IVA de la comisión | 19 %, en línea aparte | Vendedor |
| Notaría | 0,54 %, por mitades | Ambos |
| Impuesto y registro | 1,67 % + 0,5 % | Comprador |
| Retención en la fuente | 1 % | Vendedor |

Notaría, impuesto y registro son **valores de ejemplo** hasta que los confirme el abogado. Notaría, impuesto, registro y retención **no se piden ni se muestran al crear un inmueble o proyecto**: se suman como «Gastos agregados» al finalizar la compra (`gastosAgregados`, en `lib/cierre.ts`). La comisión se descuenta al girar el dinero, después del registro. Si es urbano o rural lo definirá el servidor con la ubicación; la demostración lo deduce por palabras como «vereda» o «finca» (`zonaDe`, en `lib/publicar.ts`), y la calculadora del inicio usa siempre urbano.

### Búsqueda

| Regla | Código |
| --- | --- |
| Proyectos y usados usan la misma barra de filtros en el sitio y en la plataforma. Los filtros quedan en la dirección de la página | `components/site/filter-bar.tsx`, `lib/filtros.ts` |

### Visitas

| Regla | Código |
| --- | --- |
| En un proyecto, al agendar se elige la tipología que se quiere conocer, o todas. Comprar un apartamento es otra acción: «Comprar en este proyecto» | `components/platform/campo-tipologia.tsx`, `aside-actions.tsx` |
| Si el dueño atiende, responde en 1 día hábil. Si no responde, pasa al asesor | `lib/plazos.ts` |
| Si atiende el asesor y tiene la hora libre, se confirma sola. Si no, propone 3 horas cercanas | `lib/agenda.ts` |
| Se cancela o se cambia hasta 2 horas antes. Después cuenta como inasistencia | `lib/agenda.ts` |
| Con 2 inasistencias, cada nueva cita se confirma con un código | `lib/agenda.ts` |

### Ofertas y compra de usados

| Regla | Código |
| --- | --- |
| Una sola oferta abierta por persona e inmueble. Nadie oferta por lo suyo | `lib/negociacion.ts` |
| «Simular crédito» abre una ventana sin salir de la oferta y puede llevar el monto simulado al formulario | `components/platform/simular-credito.tsx` |
| El comprador elige la vigencia: 3, 5, 7 o 10 días | `lib/plazos.ts` |
| Hasta 3 contraofertas por cada parte, con 3 días para responder cada una. Los pagos usan el último precio aceptado | `lib/negociacion.ts`, `lib/avance.ts`, `lib/plazos.ts` |
| Al aceptar una oferta, las demás quedan en espera hasta que se pague el 1 % | `components/platform/buyer-offer.tsx`, `owner-offer.tsx` |
| Apartado: 1 % en 3 días hábiles. Si no se paga, el inmueble queda disponible otra vez | `lib/cierre.ts`, `lib/plazos.ts` |
| Promesa: firma y pago del 10 % en 5 días hábiles | `lib/cierre.ts`, `lib/plazos.ts` |
| El crédito debe estar aprobado 15 días antes de las escrituras. El plazo se amplía una sola vez | `lib/creditos.ts` |
| El asesor valida los costos y ambas partes los aceptan antes de pagar el saldo | `components/platform/liquidacion.tsx` |
| El saldo propio se paga 2 días hábiles antes de la firma. La parte del crédito la gira el banco después del registro | `lib/cierre.ts` |
| La cita en la notaría se reprograma una sola vez | `components/platform/notaria.tsx` |
| La entrega y el giro al vendedor se hacen cuando la escritura queda registrada | `components/platform/cierre-final.tsx` |

### Desistir de una compra

| Caso | Qué pasa |
| --- | --- |
| Antes de pagar el 1 % | Se cierra sin costo |
| Con el 1 % pagado, desiste el comprador | Pierde el 1 % |
| Con el 1 % pagado, desiste el vendedor | Se le devuelve todo al comprador |
| Causa ajena: crédito negado, problema legal o documento falso de la otra parte | Se le devuelve todo al comprador |
| Con la promesa firmada | Lo revisa un asesor. **La regla del 10 % está por definir** |

El motivo siempre es obligatorio. Pantallas: `components/platform/desistimiento.tsx` y `desistir-comprador.tsx`.

### Compra en proyecto

No lleva 1 %, 10 % ni promesa (`lib/proyecto-compra.ts`).

- El precio de la unidad se negocia con una oferta. Al precio publicado se pasa directo a la separación.
- La unidad se bloquea solo al pagar la separación, en 3 días hábiles. El contrato se firma en 5 días hábiles.
- Una persona puede comprar varias unidades del mismo proyecto. Cada una lleva su separación, contrato, cuotas y crédito.
- El plan de pagos y el precio por piso los define cada proyecto.
- Mora: aviso al vencer y a los 5 y 15 días. A los 30, un plan nuevo o el cierre.

### Crédito, seguro y chat

| Regla | Código |
| --- | --- |
| Los documentos del crédito se suben al solicitarlo y se revisan de forma automática | `lib/creditos.ts` |
| El asesor trae opciones de varias entidades y el cliente elige | `lib/creditos.ts` |
| El seguro se paga directo a la aseguradora. Después el asesor carga la póliza | `lib/seguros.ts` |
| El asesor responde en máximo 2 días hábiles. Si no, el caso pasa a otro | `lib/plazos.ts` |
| El chat pasa a una persona si se la piden, si falla 2 veces o si el tema es de pagos, contratos, precios o legal | `lib/chat-guion.ts` |
| Una conversación se cierra sola a los 5 días sin mensajes y se puede reabrir | `lib/conversaciones.ts` |

### Notificaciones

| Regla | Código |
| --- | --- |
| Cada cuenta ve solo las suyas | `components/platform/notifications.tsx` |
| El menú muestra cuántas hay sin leer; en celular, también el botón del menú. Si no hay, no sale el número | `components/platform/shell.tsx` |
| Se marcan como leídas al abrirlas o con «Marcar todo como leído» | `components/platform/notifications.tsx` |
| Solo en la demostración: al cerrar sesión vuelven a quedar sin leer. En la versión real, lo leído se guarda en la cuenta | `lib/session.ts` |

### Recorrido guiado

- La primera vez que la cuenta entra al inicio ve una bienvenida y un recorrido general de 8 pasos. Después, la primera vez que abre cada pantalla, se le explican sus acciones (26 pantallas, hasta 4 explicaciones).
- Los dos se pueden saltar y salen una sola vez por cuenta en cada navegador. Se repiten desde Ayuda, junto a idioma y moneda: «Ver el recorrido» y «Cómo usar esta pantalla».
- Solo se explica lo que la persona tiene a la vista: por ejemplo, «Responde» sale si hay una contraoferta.
- Las opciones de crédito, los formularios de crédito y de seguro y los pasos de cierre no tienen explicación propia.
- Desde un formulario, el recorrido general no cambia de pantalla, para no perder lo escrito.
- Los textos están en `lib/recorrido.ts`. Cada explicación ubica su botón o tarjeta por el nombre: **si se cambia el nombre en la pantalla, se cambia también ahí**; si no, esa explicación deja de salir.

## Registro de decisiones

Decisiones de Serrano. Una decisión nueva se agrega al final, con su fecha; si reemplaza otra, se dice cuál.

| Fecha | Decisión |
| --- | --- |
| 19 dic. 2026 | El sitio y la plataforma no tienen modo oscuro |
| 21 dic. 2026 | Lo que depende de terceros solo muestra lo visible; la conexión la hace el desarrollador |
| 21 dic. 2026 | La publicación es automática y el equipo solo atiende excepciones |
| 21 dic. 2026 | Solo venta: sin arriendos |
| 21 dic. 2026 | La sesión de fotos es opcional y gratis |
| 22 dic. 2026 | La sesión de fotos se agenda como una visita: calendario y horas libres del fotógrafo. La agenda la define el administrador |
| 21 dic. 2026 | En los proyectos se negocia el precio con una oferta |
| 21 dic. 2026 | Los documentos del crédito van al solicitar, y el asesor trae las opciones |
| 21 dic. 2026 | La exclusividad mantiene comisión y plazo; el inmueble sale destacado |
| 22 dic. 2026 | Solo publica el dueño, sin poder |
| 22 dic. 2026 | Cuentas de propietario y constructora; no existe la de inmobiliaria |
| 22 dic. 2026 | Varias compras por persona en un proyecto y precio por piso según el proyecto |
| 22 dic. 2026 | El dueño tiene 1 día hábil para responder una visita |
| 22 dic. 2026 | Al entrar o crear la cuenta se llega al inicio de la plataforma, no a la última pantalla abierta |
| 22 dic. 2026 | Los gastos de escritura y la retención no se piden al crear: se suman al finalizar la compra como «Gastos agregados» |
| 22 dic. 2026 | Al crear o editar no se piden ni se muestran datos de contacto: salen de la cuenta |
| 22 dic. 2026 | La exclusividad se elige solo al crear el inmueble o proyecto; al firmar el contrato ya no se pregunta |
| 22 dic. 2026 | Al crear no se piden los propietarios: son 4 pasos y las observaciones van en el segundo. El proyecto es de la constructora |
| 22 dic. 2026 | Al crear no se pregunta si es usado o nuevo: lo que publica un propietario es usado y lo de una constructora es nuevo |
| 22 dic. 2026 | Todo inmueble y proyecto tiene un asesor de Serrano a cargo desde que se publica. No se le pregunta al dueño si lo quiere |
| 22 dic. 2026 | En los proyectos la tipología se elige al agendar la visita. El botón «Elegir unidad» pasa a llamarse «Comprar en este proyecto» |
| 22 dic. 2026 | El estado Ajustes se mantiene solo para dos casos: los datos no coinciden al validar después de enviar, o el equipo pide otro documento. Lo ilegible o vencido se rechaza al subirlo |
| 22 dic. 2026 | En la plataforma, Proyectos y Usados se filtran igual que en el sitio |
| 23 dic. 2026 | En la oferta, el simulador de crédito abre en una ventana |
| 23 dic. 2026 | Las solicitudes de crédito y de seguro llegan llenas con datos de ejemplo mientras se hacen pruebas. En producción se quitan |
| 23 dic. 2026 | Todos los formularios de la plataforma usan el estilo compacto de crear inmueble o proyecto |
| 23 dic. 2026 | Las notificaciones muestran un contador cuando hay alguna sin leer |
| 23 dic. 2026 | La plataforma tiene un recorrido guiado de 8 pasos (`components/platform/recorrido.tsx`, textos en `lib/recorrido.ts`). Se abre solo la primera vez que la cuenta entra al inicio, se puede saltar y se vuelve a ver desde «Ayuda», junto a idioma y moneda. Si se abre desde un formulario, no cambia de pantalla, para no perder lo escrito |
| 23 dic. 2026 | El recorrido guiado también explica las acciones de cada pantalla, igual que en el administrador. «Ayuda» tiene tres opciones: «Cómo usar esta pantalla», «Ver el recorrido» y «Centro de ayuda» |

Qué se preguntó y por qué: [auditoría de flujos](docs/auditoria-flujos.md). Es un documento histórico: describe cómo estaba todo antes de los cambios.

## Por confirmar

| Tema | Quién | Mientras tanto |
| --- | --- | --- |
| Porcentajes de notaría, impuesto y registro | Abogado | Valores de ejemplo |
| Cómo se sabe que un inmueble tiene varios dueños, ahora que no se preguntan al crearlo | Serrano | Solo firma el dueño de la cuenta |
| Qué pasa con el 10 % si alguien desiste con la promesa firmada | Serrano y el abogado | Lo revisa un asesor; no se cobra |
| Textos del contrato de corretaje, la promesa y el contrato de unidad | Abogado | Textos de ejemplo |
| Cuánto tiempo se guardan los documentos y cómo se elimina una cuenta | Abogado | No se borra nada solo |
| Fiduciaria y pasarela: costos, tiempos y montos máximos | Serrano y los proveedores | Pagos simulados |
| Proveedor de identidad y vigencia de la validación | Serrano y el desarrollador | Respuesta simulada, con vigencia de 12 meses |
| Tasas, plazos y mínimos de los cotizadores | Serrano | Cifras inventadas |
| Tope de 20 % al ofrecer una comisión mayor | Serrano | Límite puesto en la pantalla |

Las reglas que se completaron por coherencia, sin preguntarlas una por una, están en [Detalles completados](docs/flujos-plataforma.md#detalles-completados-por-coherencia).

## Diferencias conocidas

- **El administrador y este sitio no comparten datos todavía.** Cambiar un porcentaje, un plazo, una ciudad o un texto en el administrador no cambia nada aquí: hay que esperar al servidor. Mientras tanto, los valores se mantienen iguales a mano en los dos proyectos.
- Aquí los plazos se muestran como texto y sus vencimientos se simulan. El cálculo con festivos solo está en el administrador (`lib/festivos.ts`).

## Diseño y documentos

- [Guía de estilos](docs/estilos.md): obligatoria para cualquier pantalla nueva.
- Diseño del sitio y la plataforma: https://claude.ai/artifact/3yJN9q1rWyb7sQFuHpUeWk
- [Flujos de la plataforma](docs/flujos-plataforma.md): la especificación completa.
- [Qué es demostración y qué falta](docs/demo-y-pendientes.md) · [De dónde sale cada dato del inicio](docs/plataforma-inicio.md)
- Diseño del administrador: https://claude.ai/artifact/X1FZK2Y7o5Fc4tJcRevGVS
- Guion del chat: https://claude.ai/artifact/J7bwA6xWx5Exhj5CTywvG5

Los enlaces de diseño y del guion son privados: pida acceso al equipo de Serrano.
