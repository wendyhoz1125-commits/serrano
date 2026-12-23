# Flujos de la plataforma (especificación)

Base para pasar a código. Cada flujo dice quién actúa, qué se valida, qué pasa si no se cumple y en qué estado queda. Las marcas **P1…P5** señalan lo único que sigue pendiente: depende del abogado o de proveedores y está al final, con lo que se hace mientras tanto.

## Decisiones confirmadas

| Tema | Decisión |
| --- | --- |
| Identidad | Toda cuenta la valida al registrarse, con proveedor externo. 3 intentos y luego asesor. |
| Documentos y fotos | Documentos obligatorios, validados con IA; fotos opcionales. El dudoso se rechaza solo; tras 2 rechazos puede pedir asesor. |
| Limitaciones | Hipoteca, patrimonio de familia y afectación a vivienda se publican. Embargo, demanda y extinción de dominio, no. |
| Duplicados | Se bloquea el segundo anuncio. |
| Comisión | Propietario 5 % urbano y 3 % rural; constructora 3,33 % y 2 %. Más IVA, en línea aparte. Se cobra al firmar escrituras: la fiduciaria la descuenta. |
| Contrato de corretaje | 6 meses, con o sin exclusividad. 5 días para firmar. Aviso 30 días antes de vencer. |
| Retiro | Sin costo si no hay oferta aceptada; con oferta aceptada hay que desistir. |
| Cambio de precio | No exige firmar de nuevo; las ofertas hechas no cambian. |
| Visitas | Confirma el dueño si atiende; si no, se confirman solas con el asesor. Cancelar hasta 2 horas antes. |
| Asesor | Siempre hay uno a cargo: se asigna solo al publicar, por zona y menor carga. No se le pregunta al dueño. Responde en 2 días hábiles. |
| Tareas obligatorias del asesor | Validar costos y cobros al cierre, y responder créditos y seguros. |
| Ofertas | Al aceptar una, las demás esperan el 1 %. Hasta 3 contraofertas por cada parte. |
| Plazos de pago | 3 días hábiles para el 1 % y 5 para la promesa con el 10 %. |
| Custodia | El dinero de la pasarela lo guarda una fiduciaria. |
| Saldo | Lo propio por pasarela antes de escriturar; el crédito lo gira el banco tras el registro y el asesor lo confirma. |
| Desistir con el 1 % pagado | Si desiste el comprador, lo pierde; si desiste el vendedor, se devuelve completo. |
| Causa ajena | Crédito negado o problema legal: se devuelve todo. |
| Gastos | Notaría por mitades; impuesto y registro del comprador; retención del vendedor. Configurable. |
| Entrega y giro | Cuando la escritura queda registrada. |
| Proyectos | Separación y cuota inicial en cuotas. Mora: avisos al vencer y a los 5 y 15 días; a los 30, nuevo plan o cierre. |

### Decididas el 21 de diciembre de 2026

Salen de `docs/auditoria-flujos.md`. Código y láminas ya reflejan dinero y cierre, publicación, tipos, fotos, exclusividad, compra en proyecto, crédito, plazos y textos, duplicados y continuidad (bloques 1 a 7).

| Tema | Decisión |
| --- | --- |
| Publicación | Automática: la IA valida, el dueño firma y se publica. El equipo solo ve excepciones. |
| Tipos | Casa, apartamento, lote, local comercial, oficina o proyecto. Solo venta: no hay arriendos. |
| Sesión de fotos | Opcional y gratis. Se pide al crear o editar, o desde el listado, eligiendo día y hora en la agenda del fotógrafo (la define el administrador). Al empezar, en el área metropolitana de Bucaramanga; el administrador cambia las ciudades. No frena la publicación. |
| Exclusividad | Misma comisión y plazo. Sale destacado y no puede venderse por fuera durante el contrato. |
| Proyectos | El precio de la unidad se negocia con una oferta; al aceptarla, se separa con ese precio. La unidad se bloquea solo al pagar la separación. Una persona puede comprar varias unidades del mismo proyecto. |
| Quién publica | Solo el dueño del inmueble o el representante legal de la constructora. No se publica con poder. |
| Precio por piso | Lo define cada proyecto. |
| Tipos de cuenta | Propietario (persona natural o jurídica) y constructora. No hay cuentas de inmobiliaria. Los proyectos llevan la comisión de constructora y solo los publica esa cuenta: a un propietario no se le ofrece. |
| Crédito | Los documentos van al solicitar y los revisa la IA. El asesor trae opciones de varias entidades y el cliente elige. |
| Primera versión del administrador | Incluye clientes y embudos, turnos y asistencia. |

## Detalles completados por coherencia

No se preguntaron uno por uno: se completaron para que los flujos no tengan huecos. Se pueden cambiar.

- El dueño elige con o sin exclusividad al crear el inmueble o proyecto. Al firmar solo se muestra lo que eligió.
- La comisión se causa al firmar escrituras, pero se descuenta cuando la fiduciaria gira, tras el registro.
- Los plazos son en días hábiles, salvo la vigencia de ofertas y contraofertas, la mora y los avisos de vencimiento, que son calendario.
- La matrícula se pide al principio, para detectar duplicados antes de subir documentos.
- Antes de la promesa se pide un certificado de tradición nuevo.
- Si hay varios dueños, todos aceptan la oferta y firman.
- Una persona solo puede tener una oferta abierta por inmueble y no puede ofertar por lo suyo.
- El dueño tiene 1 día hábil para responder una visita; después pasa al asesor.
- Con 2 inasistencias, cada nueva cita se confirma con un código.
- El crédito debe estar aprobado 15 días antes de las escrituras; se puede ampliar una vez.
- El saldo propio se paga 2 días hábiles antes de la firma. Una cita en notaría se reprograma una sola vez.
- Si el dinero guardado no alcanza para la comisión (compra casi toda con crédito), el vendedor paga la diferencia.
- El pago del seguro va directo a la aseguradora y el de proyectos, a la fiducia del proyecto.
- El código de verificación vence a los 10 minutos; el chat se cierra a los 5 días sin mensajes.

## 1. Registro e identidad

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Persona | Elige tipo de cuenta | Propietario (persona natural o jurídica) o constructora. La misma cuenta sirve para comprar y vender; el tipo define la comisión al publicar. | — | — |  |
| 2 | Persona | Llena datos y autoriza | Natural: nombre y cédula. Jurídica y constructora: razón social, NIT y representante legal. Correo, celular, contraseña, captcha. Dos autorizaciones separadas: tratamiento de datos y datos biométricos para validar identidad. | Dato errado: aviso bajo el campo al escribir. Sin autorizaciones no avanza. | — |  |
| 3 | Sistema | ¿Correo, celular o documento ya existen? | Se comprueba antes de crear. | Sí: ofrece iniciar sesión o recuperar contraseña. No crea otra cuenta. | — |  |
| 4 | Sistema | ¿Código de correo y celular correcto? | Código de un solo uso, vence a los 10 minutos. | Errado o vencido: reenvía, máximo 5 veces por hora. | Pendiente de identidad |  |
| 5 | Sistema | ¿Identidad válida? | Proveedor externo: documento, rostro y listas restrictivas. Persona jurídica: se valida al representante legal y que figure en Cámara de Comercio. Devuelve un token con fecha de vigencia. | No: hasta 3 intentos. Luego la revisa un asesor. | Activa / En revisión | P3 |
| 6 | Sistema | Activa la cuenta | El token se revisa al publicar, ofertar y firmar; si venció, se valida otra vez sin perder lo hecho. Las cuentas creadas antes de esta regla validan al volver a entrar. | — | Activa. Aviso: bienvenida |  |

## 2. Publicar inmueble o proyecto

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Sistema | ¿Token de identidad vigente? | Se revisa al entrar a Publicar. | No: valida identidad y vuelve al mismo punto. | — |  |
| 2 | Persona | Tipo, matrícula y ubicación | Casa, apartamento, lote, local comercial, oficina o proyecto. No se pregunta si es usado o nuevo: el de un propietario es usado y el de una constructora, nuevo. Matrícula inmobiliaria, dirección y punto en el mapa. Guarda solo en cada paso. | Si sale, continúa después desde Mis publicaciones. | Borrador |  |
| 3 | Sistema | ¿Ya está publicado? | Compara la matrícula con publicaciones activas. Va de primero para no hacerle subir todo en vano. | Sí: se bloquea. Puede pedir revisión al asesor si el otro anuncio no es legítimo. | — |  |
| 4 | Sistema | ¿La ubicación es válida? | El backend define urbano o rural y con ello la comisión mínima: propietario 5 % / 3 %; constructora 3,33 % / 2 %. Más IVA. | No la encuentra: corrige el punto en el mapa. | — |  |
| 5 | Persona | Datos, precio y visitas | Área, habitaciones, año, administración, ocupación, hipoteca. Comisión mayor opcional. Indica si atenderá las visitas. Elige con o sin exclusividad y puede dejar observaciones. | Sin los datos obligatorios no avanza. | — |  |
| 6 | Sistema | Compara el precio | Aviso frente a inmuebles similares de la zona. | Muy alto o muy bajo: avisa, pero no bloquea. | — |  |
| 7 | Persona | ¿Publica el dueño? | Solo publica el dueño: el certificado debe estar a su nombre. No se le preguntan los propietarios: sus datos salen de la cuenta. Proyecto: el dueño es la constructora y firma su representante legal. | Si está a nombre de otra persona, se rechaza el certificado. | — |  |
| 8 | Persona | Sube documentos | Inmueble: certificado de tradición (máximo 30 días), última escritura pública, cédula de los dueños, predial y administración al día. Proyecto: además licencia de construcción, fiducia y Cámara de Comercio. La lista se configura. | Sin todos no puede enviar. | — |  |
| 9 | Sistema | ¿La IA aprueba los documentos? | Tipo, legibilidad, vigencia, titular y limitaciones. Hipoteca, patrimonio de familia o afectación a vivienda: se acepta y se levanta al cierre. Ilegible o vencido: lo cambia al instante. Embargo, demanda o extinción de dominio: no se publica. | Dudoso: se rechaza con motivo. Sube otro; tras 2 rechazos puede pedir asesor. Con embargo no se publica. Ajustes: solo si, ya enviada, los datos no coinciden con los documentos o el equipo pide otro documento. Al corregir se valida otra vez y pasa a firmar. | Validando / Ajustes / Rechazado |  |
| 10 | Persona | ¿Sube fotos? | Opcionales. Horizontales 3:2; valida tamaño y luz. En las ciudades habilitadas puede agendar una sesión con fotógrafo, sin costo, en los días y horas libres. | Sin fotos: imagen genérica. Foto mala: se rechaza solo esa foto. | — |  |
| 11 | Persona | ¿Firma el contrato de corretaje? | El sistema lo genera con la configuración del administrador: 6 meses y la comisión calculada. Muestra la exclusividad que eligió al crear, sin volver a preguntarla (con ella sale destacado y no vende por fuera). Firma el dueño de la cuenta; cómo se registran otros dueños está por confirmar. 5 días hábiles. | No firma a tiempo: vuelve a Borrador y se le avisa. | Por firmar | P4 |
| 12 | Sistema | ¿Hay asesor disponible? | Siempre se asigna uno solo, por zona y menor carga. No se le pregunta al dueño. | No: se publica igual y empiezan las alertas diarias al administrador para que lo asigne. | — |  |
| 13 | Sistema | Publica | Sale en la web y en los portales configurados. | — | Publicado. Aviso: ya está en línea |  |

## 3. Cambios, vencimiento y retiro

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Persona | ¿Está libre de oferta aceptada? | Se revisa antes de cualquier cambio. | No: no puede editar el precio, ocultar ni retirar. Debe desistir (flujo 9). | — |  |
| 2 | Persona | Edita precio, datos o fotos | El precio no exige firmar otra vez: la comisión es un porcentaje. Las ofertas ya hechas conservan sus condiciones y se avisa a quien ofertó. | — | — |  |
| 3 | Sistema | ¿Pasa las validaciones? | Las mismas de publicar, solo para lo que cambió. Cambiar ubicación o matrícula recalcula la comisión y exige firmar de nuevo. | No: sigue en línea la versión anterior y se explica el motivo. | Aviso: cambio no aplicado |  |
| 4 | Persona | ¿Oculta o retira? | Sin costo si no hay oferta aceptada. Ocultar es temporal; retirar termina el contrato. | Con visitas u ofertas abiertas: se cierran solas y se avisa a cada persona. | Oculta / Retirada |  |
| 5 | Persona | ¿Renueva el contrato a los 6 meses? | Avisos 30, 15 y 5 días antes. Renueva con firma digital. Con un negocio en curso, el contrato se mantiene hasta que termine. | No: la publicación se oculta al vencer. | Vencida |  |
| 6 | Sistema | Guarda el historial | Qué cambió, quién y cuándo. | — | Historial |  |

## 4. Buscar y visitar

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Persona | Busca, filtra y cotiza | Proyectos o usados. No necesita sesión. | Sin resultados: sugiere quitar filtros. | — |  |
| 2 | Persona | ¿Tiene sesión? | Favoritos y visitas la exigen. | No: inicia sesión y vuelve a donde estaba. | — |  |
| 3 | Persona | Elige día y hora | En un proyecto elige primero la tipología que quiere conocer, o todas. Solo horarios configurados, con la antelación mínima. No muestra horas ocupadas ni deja dos visitas abiertas al mismo inmueble. | Sin horarios: ofrece avisarle cuando se abran. | Solicitada |  |
| 4 | Persona | ¿Atiende el dueño? | Si atiende, confirma, propone otra hora o rechaza en 1 día hábil. | No atiende o no responde: pasa a la agenda del asesor. Si no hay, se asigna uno. | Solicitada / Propuesta / Rechazada |  |
| 5 | Sistema | ¿El asesor está disponible? | Solo cuando el dueño no atiende. Si hay espacio, se confirma sola. | No: propone las 3 horas libres más cercanas. | Confirmada / Propuesta |  |
| 6 | Sistema | Recuerda la visita | Aviso a ambos un día y dos horas antes, con la dirección exacta. | — | Confirmada |  |
| 7 | Persona | ¿Mantiene la visita? | Puede cancelar o cambiar la hora hasta 2 horas antes, sin consecuencia. | Cancela más tarde: cuenta como inasistencia. | Cancelada |  |
| 8 | Persona | ¿Se hizo la visita? | La marca quien atendió. El visitante opina y puede ofertar. | No asistió: queda registrado. Con 2 inasistencias confirma cada nueva cita con un código. | Realizada / No realizada |  |

## 5. Oferta y negociación

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Persona | ¿Puede ofertar? | Sesión e identidad vigente. Una sola oferta abierta por persona e inmueble; el dueño no oferta por lo suyo. | No: se le explica y va al paso que falta. | — |  |
| 2 | Persona | Envía la oferta | Monto, forma de pago (propio, crédito o mixto), escrituras a 30, 45, 60 o 90 días y vigencia de 3, 5, 7 o 10 días. En proyecto va al flujo 8. | Monto vacío o financiación mayor que el monto: no envía. | Enviada. Aviso al vendedor |  |
| 3 | Sistema | ¿Sigue disponible? | Se revisa al enviar y al aceptar. | Apartado pagado: no recibe ofertas; ofrece avisarle si se libera. | — |  |
| 4 | Persona | ¿El vendedor responde a tiempo? | Acepta, rechaza con motivo o contraoferta, dentro de la vigencia. Si hay varios dueños, aceptan todos. | No responde: vence sola y se avisa. | Rechazada / Vencida |  |
| 5 | Persona | ¿Hay acuerdo? | Hasta 3 contraofertas por cada parte; 3 días para responder cada una. | Agotadas las 3: solo aceptar o rechazar. Sin respuesta: vence. | Contraoferta |  |
| 6 | Sistema | Oferta aceptada | Fija monto, plazo y forma de pago. Si no hay asesor, lo asigna solo. Solo puede haber una aceptada a la vez. | Las demás quedan en espera; al pagarse el 1 % se rechazan solas. | Aceptada / En espera |  |

## 6. Apartado y promesa (usados)

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Persona | ¿Paga el 1 % en 3 días hábiles? | Por pasarela; el dinero lo guarda la fiduciaria. El inmueble sigue visible hasta que se pague. | No: cae la aceptación, vuelve a estar disponible y se reactivan las ofertas en espera. | Apartado. Sale de la venta | P2 |
| 2 | Sistema | ¿La pasarela confirmó el pago? | Solo cuenta el pago confirmado. Mientras está en proceso, el plazo se detiene. | Rechazado: reintenta. Si se paga dos veces, se devuelve lo repetido. | — |  |
| 3 | Sistema | ¿El certificado sigue limpio? | Pide uno nuevo: el de publicar ya pudo vencer. | Apareció un embargo: se detiene y se devuelve el 1 % completo. | — |  |
| 4 | Sistema | Genera la promesa | Con lo acordado. Con crédito, queda condicionada a su aprobación. Incluye fecha y notaría de las escrituras. | — | Promesa por firmar | P1, P4 |
| 5 | Persona | ¿Firman todos y paga el 10 %? | 5 días hábiles. Firma digital de comprador y de todos los dueños; el 10 % va a la fiduciaria. | No: es desistimiento de quien no cumplió (flujo 9). | Promesa firmada | P2 |
| 6 | Persona | ¿Crédito aprobado, si lo necesita? | Solicitud en el flujo 10. Debe estar aprobado 15 días antes de las escrituras. | Negado: se deshace y se devuelve todo. Demora: las partes amplían el plazo una vez. | Crédito en estudio |  |

## 7. Cierre y escrituras (usados)

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Sistema | Calcula costos y cobros | Saldo, comisión más IVA, notaría por mitades, impuesto y registro del comprador, retención del vendedor y pago de la hipoteca si existe. | — | Liquidación |  |
| 2 | Asesor | ¿El asesor aprueba los costos? | OBLIGATORIO. 2 días hábiles; nada avanza sin esto. | No: los corrige con una nota. Si no responde, se reasigna y avisa al administrador. | Por validar |  |
| 3 | Persona | ¿Comprador y vendedor aceptan? | Ambos ven quién paga qué. | No: comentan y el asesor ajusta. Queda cada versión. | Costos validados |  |
| 4 | Persona | ¿Pagó su parte propia? | El saldo con recursos propios y sus gastos, por pasarela a la fiduciaria, 2 días hábiles antes de la firma. | No: se aplaza la cita. Si no paga, es desistimiento. | Saldo propio pagado | P2 |
| 5 | Persona | ¿Firman las escrituras? | En la notaría, con todos los dueños. El asesor acompaña. | No asisten: se reprograma una vez. A la segunda, desistimiento. | Escrituras firmadas |  |
| 6 | Sistema | ¿Quedó registrada? | Certificado nuevo con el comprador como dueño. | Registro la devuelve: el asesor corrige y se presenta otra vez. | En registro |  |
| 7 | Asesor | ¿Llegó el dinero del crédito? | Solo si hay crédito: el banco gira directo al vendedor tras el registro. El asesor lo confirma con soporte. | No: aviso al banco y al comprador; no se entrega. | Crédito desembolsado |  |
| 8 | Sistema | Gira, cobra y entrega | La fiduciaria descuenta comisión e IVA y gira el resto al vendedor. Entrega con acta firmada. | Compra casi toda con crédito: si lo guardado no cubre la comisión, el vendedor paga la diferencia. | Vendido. Aviso a ambos |  |

## 8. Compra en proyecto

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Persona | Elige unidad y plan | Unidad numerada y disponible, con el plan de cuotas que configuró el proyecto. Al precio publicado pasa directo a la separación. Puede ofertar otro precio: la constructora acepta, contraoferta o rechaza, con los plazos del flujo 5. | Unidad separada: ofrece otras o avisarle si se libera. | — |  |
| 2 | Persona | ¿Paga la separación en 3 días hábiles? | Va a la fiducia del proyecto. Bloquea solo esa unidad; el proyecto sigue publicado. | No: la unidad vuelve a estar disponible. | Unidad separada | P2 |
| 3 | Persona | ¿Firma el contrato de la unidad? | Contrato de la constructora, firma digital, 5 días hábiles. | No: se devuelve la separación según el contrato del proyecto. | Contrato firmado | P4 |
| 4 | Persona | ¿Cuota inicial al día? | Cobro y recordatorio automático de cada cuota. | Avisos al vencer y a los 5 y 15 días. A los 30, nuevo plan con el asesor o cierre. | Al día / En mora |  |
| 5 | Persona | ¿Crédito aprobado, si lo necesita? | Se pide antes de la entrega; flujo 10. | Negado: busca otra entidad o se cierra según el contrato. | Crédito en estudio |  |
| 6 | Asesor | ¿El asesor valida costos y cobros? | OBLIGATORIO, igual que en usados. | No: corrige y vuelve a validar. | Costos validados |  |
| 7 | Sistema | Escritura, registro y entrega | Cuando la obra termina. La constructora informa el avance y cualquier cambio de fecha. | Retraso de obra: se avisa y aplica el contrato del proyecto. | Entregada |  |

## 9. Desistimiento (usados)

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Persona | Pide desistir | Motivo obligatorio. Ve lo que pierde o recupera antes de confirmar. | — | — |  |
| 2 | Sistema | ¿Ya se pagó el apartado? | Con pago, sigue la revisión. | No: se cierra sin costo. | Desistida |  |
| 3 | Sistema | ¿Es por decisión propia? | Causa ajena: crédito negado, problema legal del inmueble o documento falso de la otra parte. | No, es causa ajena: se devuelve todo al comprador. | Devolución total |  |
| 4 | Sistema | ¿Aún no hay promesa firmada? | Si desiste el comprador, pierde el 1 %; si desiste el vendedor, se le devuelve completo al comprador. | Ya hay promesa: la regla del 10 % está por definir; el caso pasa al asesor. | Desistida | P1 |
| 5 | Asesor | ¿El asesor confirma el valor? | Revisa causa, soportes y cuánto se devuelve. 2 días hábiles. | Desacuerdo: lo toma el área legal y el dinero sigue en la fiduciaria. | En revisión |  |
| 6 | Sistema | Devuelve y republica | La fiduciaria gira. El inmueble vuelve a la venta si el contrato sigue vigente y se avisa a quien lo pidió. | Contrato vencido: queda oculto hasta renovar. | Publicado / Oculta |  |

## 10. Crédito

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Persona | Simula | Sin sesión deja datos de contacto. Lo simulado pasa a la solicitud. Valores con mínimos; el error sale al escribir. | — | Cotización |  |
| 2 | Persona | ¿Solicita el crédito? | Exige sesión. Si viene de una compra, trae el inmueble y el monto. La entidad preferida es opcional. Cédula, certificado laboral, extractos y autorización para consultar centrales de riesgo. | Incompleta: queda guardada y se le recuerda. | Borrador |  |
| 3 | Sistema | ¿Documentos válidos? | La IA revisa tipo, legibilidad, vigencia y titular. | No: pide la corrección exacta. Tras 2 rechazos, asesor. | Correcciones |  |
| 4 | Asesor | ¿La entidad lo aprobó? | OBLIGATORIO: el asesor gestiona con la entidad y registra la respuesta. Primer contacto en 2 días hábiles. | No: muestra el motivo y permite intentar con otra entidad. Trae opciones de varias entidades. | Aprobada / Rechazada |  |
| 5 | Persona | ¿Elige una opción y acepta las condiciones? | Monto, tasa, plazo y fecha hasta la que vale la aprobación. Se une al negocio si tiene uno. | No: se cierra con motivo. Puede pedir otro crédito cuando quiera. | Aprobada / Cerrada |  |

## 11. Seguro

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Persona | Cotiza | Hogar, desastres o vida deudor. Valor con mínimo. Sin sesión deja datos de contacto. | Valor bajo el mínimo: error al escribir. | Cotización |  |
| 2 | Sistema | ¿Información completa? | Datos y documentos según el tipo de seguro. | No: indica qué falta y queda guardada. | Incompleta |  |
| 3 | Asesor | ¿Hay opciones de aseguradoras? | OBLIGATORIO: el asesor carga opciones en 2 días hábiles. | No: se cierra con el motivo. Si el asesor no responde, se reasigna. | Cotizando |  |
| 4 | Persona | ¿Elige una opción? | Compara precio y cobertura. Cada opción muestra hasta cuándo vale. | No: recordatorio; al vencer se cotiza de nuevo. | Pendiente |  |
| 5 | Persona | ¿Paga a la aseguradora? | El pago va directo a la aseguradora. | No: no hay cobertura y sigue Pendiente. | Pendiente |  |
| 6 | Asesor | Activa la póliza | Carga número, vigencia y documento. Aviso 30 días antes de vencer. | — | Activa |  |

## 12. Chat y asesor

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Persona | Escribe al chat | Elige tema o escribe. Con sesión, la IA conoce sus inmuebles y trámites. | — | — |  |
| 2 | Sistema | ¿La IA puede resolver? | Responde solo con las reglas configuradas; no negocia precios ni da asesoría legal. | No: pide una persona, falla 2 veces o es de pagos o contratos. Pasa con el resumen. | Con asesor |  |
| 3 | Sistema | ¿Ya tiene asesor? | Si el tema es de un inmueble, va al asesor de ese inmueble. | No: asigna uno por zona y menor carga. Sin sesión, pide datos de contacto. | — |  |
| 4 | Asesor | ¿Responde en 2 días hábiles? | La persona ve el plazo. | No: se reasigna y avisa al administrador. | Respondida |  |
| 5 | Persona | Cierra y califica | Se cierra sola a los 5 días sin mensajes; puede reabrirla. | — | Cerrada |  |

## 13. Administrador y asesor

| # | Quién | Paso | Reglas y validaciones | Si no pasa o alternativa | Estado y aviso | Pendiente |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Administrador | ¿Está todo configurado? | Empresa, sedes, zonas, horarios, contrato, comisiones, documentos, gastos de cierre, plazos, portales, reglas de IA y ciudades con sesión de fotos. | Sin contrato, comisiones y zonas no se puede publicar. | — |  |
| 2 | Administrador | Crea usuarios y permisos | Cada tipo de usuario ve solo sus módulos. Cambiar la configuración nunca altera contratos ya firmados. | — | Usuario activo |  |
| 3 | Sistema | ¿Todo inmueble tiene asesor? | Alerta diaria en el panel y por correo mientras falte. | No: el administrador lo asigna. A los 2 días hábiles pasa a urgente. | Sin asesor |  |
| 4 | Asesor | Supervisa excepciones | Un solo tablero: rechazos, pagos fallidos, plazos por vencer y casos derivados. | — | — |  |
| 5 | Asesor | ¿Cumplió sus tareas obligatorias? | Costos del cierre, créditos, seguros y revisiones pedidas. | Vencidas a los 2 días hábiles: se reasignan y avisa al administrador. | Pendiente / Hecha |  |
| 6 | Administrador | Cambia o retira un asesor | Vacaciones o salida: sus casos pasan a otro, con todo el historial, y se avisa a los clientes. | — | Reasignado |  |
| 7 | Sistema | Deja trazabilidad | Quién hizo qué y cuándo, incluido lo que decidió la IA y por qué. | — | Historial | P5 |

## Estados

Después del primer punto medio van las salidas que pueden darse en otro momento. Varios estados son nuevos: la app de demostración aún no los tiene.

| Objeto | Estados |
| --- | --- |
| Cuenta | Pendiente de identidad → Activa · En revisión · Suspendida |
| Publicación | Borrador → Validando → Ajustes / Rechazado → Por firmar → Publicado ↔ Oculta → Apartado → Vendido · Vencida · Retirada |
| Oferta | Enviada → Contraoferta → Aceptada → Apartado → Promesa firmada → Costos validados → Saldo propio pagado → Escrituras firmadas → En registro → Cerrada · En espera · Rechazada · Vencida · Desistida |
| Unidad de proyecto | Disponible → Separada → Contrato firmado → Al día / En mora → Costos validados → Entregada |
| Visita | Solicitada → Propuesta → Confirmada → Realizada / No realizada · Cancelada · Rechazada |
| Crédito | Borrador → Revisión ↔ Correcciones → Aprobada / Rechazada → Desembolsado · Cerrada |
| Seguro | Incompleta → Cotizando → Pendiente → Activa → Vencida · Cerrada |
| Pago | Iniciado → En proceso → Confirmado / Rechazado → Devuelto |
| Conversación | Con IA → Con asesor → Respondida → Cerrada |

## Pendiente

**Decisión:** en lo que depende de terceros (P1 a P5) solo se diseña y se programa lo que se ve en la plataforma. La conexión con la fiduciaria, la pasarela, el proveedor de identidad y demás servicios (API) la hace el desarrollador cuando existan los convenios; mientras tanto se usan las simulaciones de demostración.

| # | Qué falta | Quién lo define | Mientras tanto |
| --- | --- | --- | --- |
| P1 | Qué pasa con el 10 % si alguien desiste con la promesa firmada | Usted y su abogado | Los casos van al asesor; no activar el cobro real del 10 %. |
| P2 | Convenio con la fiduciaria y la pasarela: costos, tiempos de giro y montos máximos | Serrano con los proveedores | Los pagos se programan como demostración. |
| P3 | Proveedor de validación de identidad y su costo por consulta | Serrano y el desarrollador | Se simula una respuesta válida. |
| P4 | Texto legal del contrato de corretaje (con y sin exclusividad), la promesa y el contrato de unidad | Abogado | Se usa un texto de ejemplo marcado como borrador. |
| P5 | Cuánto tiempo se guardan documentos, cómo se elimina una cuenta y qué reportes exige la ley contra el lavado de activos | Abogado | No se borra nada de forma automática. |
