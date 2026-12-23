# Plataforma · Inicio (`/plataforma`)

De dónde sale cada dato del inicio y qué se espera en la versión real. **Las cifras de las publicaciones y ofertas salen de `lib/ofertas.ts`** (datos de ejemplo); lo demás se indica en cada tabla.

## Qué vista se muestra

| Vista | Hoy | Se espera |
| --- | --- | --- |
| Persona con inmuebles (`home-vendedor.tsx`) | Es la que sale por defecto | Para quien tiene al menos una publicación |
| Persona sin publicaciones (`home-new.tsx`) | `/plataforma?nuevo` | Quien no ha publicado: «Quiero comprar» y «Quiero vender» |
| Comprador con ofertas | `/plataforma?comprador` | Lo anterior más la gráfica de sus ofertas por estado (`grafica-ofertas.tsx`), desde que hace la primera oferta |

## Encabezado

| Dato | De dónde viene hoy | Qué se espera |
| --- | --- | --- |
| Nombre («Hola, Camila») | Primer nombre guardado al entrar (`serrano:nombre`) | Nombre de la cuenta autenticada |
| Frase «Así van tus ventas» | Texto fijo | Igual |
| Botón «Publicar» | Cada opción abre su formulario: inmueble o proyecto. El de proyecto solo lo ve la constructora | Igual |

## Requiere tu atención

| Dato | De dónde viene hoy | Qué se espera |
| --- | --- | --- |
| Oferta de $ 1.200.000.000 por Casa Terrazas de Ruitoque | La oferta vigente más alta de la publicación | Lista de pendientes reales (ofertas por responder, documentos, firmas, ajustes), del más urgente al menos. Sin pendientes, la tarjeta no se muestra |

## Tus inmuebles

Muestra dos publicaciones de ejemplo. Se espera una por cada publicación de la persona.

### Publicado · Casa Terrazas de Ruitoque

| Dato | De dónde viene hoy | Qué se espera |
| --- | --- | --- |
| Nombre, ciudad, precio ($ 1.250.000.000) y foto | `lib/ofertas.ts` | De la publicación |
| Estado «Publicado» | Fijo en la tarjeta | Estado real: Borrador, Revisión, Ajustes, Contrato, Publicado, Oculta o Rechazado |
| Gráfica de vistas, 14 días | Lista fija de 14 números | Vistas por día del aviso |
| «En aumento» | Texto fijo | Calculado al comparar con el periodo anterior |
| 1.240 vistas · 4 visitas · 3 ofertas (2 vigentes) | `lib/ofertas.ts` | Totales reales. Desde que se publicó hasta hoy |
| Siguiente paso | Texto fijo | Según el estado de la publicación y sus ofertas |

### En revisión · Apartamento en Cabecera

| Dato | De dónde viene hoy | Qué se espera |
| --- | --- | --- |
| Etapas Datos, Fotos, Revisión, Publicado, Ofertas, Cierre | Fijas, en el paso 3 de 6 | Etapa real de la publicación |
| «Suele tardar de 1 a 2 días hábiles» | Texto fijo | Igual |

## Herramientas

| Dato | De dónde viene hoy | Qué se espera |
| --- | --- | --- |
| ¿Cuánto recibirías? Precio base $ 1.250.000.000 | `calcular-recibes.tsx` | El precio de la publicación de la persona |
| Comisión de Serrano | `calcular-recibes.tsx`. El tipo de cliente sale de la cuenta; la zona es siempre urbana en la demo | Según tipo de cliente y geolocalización del inmueble (tabla siguiente). El cliente puede ofrecer un porcentaje mayor |
| Gastos notariales 0,27 % (mitad de 0,54 %) y retención 1 % | Fijos en `calcular-recibes.tsx` | Se dejan así, como aproximados; los confirma el asesor |
| Prepara tus inmuebles (3 inmuebles y su paso) | Nombres de `lib/ofertas.ts`; el paso de cada uno es fijo | Las publicaciones de la persona y su paso: Fotos, Documentos, Paz y salvo |
| Tu asesor Serrano | Texto fijo; el botón abre el chat de la plataforma | Nombre del asesor asignado al inmueble. Responde en máximo 2 días hábiles |

### Comisión mínima de venta

| Cliente | Rural | Urbano |
| --- | --- | --- |
| Propietario | 3 % | 5 % |
| Constructora | 2 % | 3,33 % |

El tipo de cliente se toma del registro (propietario o constructora). **La zona (urbana o rural) la debe definir el backend a partir de la geolocalización del inmueble**; la persona no la elige. Como la entrega no incluye backend, la demo siempre usa urbano.

La calculadora admite un porcentaje mayor, hasta 20 % (tope puesto en la pantalla, no acordado).

## Cifras de una publicación

Vistas, visitas y ofertas se cuentan **desde que se publicó hasta hoy**. La gráfica de vistas muestra solo los últimos 14 días.

## Menú lateral y campana

| Dato | De dónde viene hoy | Qué se espera |
| --- | --- | --- |
| Número de notificaciones sin leer | Notificaciones de ejemplo (`lib/notificaciones.ts`) menos las leídas en este navegador. Al cerrar sesión vuelven a quedar sin leer, para poder probar el contador | Notificaciones reales de la cuenta |
| «Cuenta de demostración» | Texto fijo | Correo o tipo de cuenta |

## Vista sin publicaciones

Ofrece «Quiero comprar», «Quiero vender», accesos a herramientas y el asesor. Al comprador que ya ofertó le añade la gráfica: Enviada, Contraoferta, Aceptada, Rechazada y Vencida.
