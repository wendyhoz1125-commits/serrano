# Auditoría de flujos: vendedor, comprador y administrador

Fecha: 21 de diciembre de 2026. Versión revisada: `f32fa61`. No se cambió código ni diseño.

> **Documento histórico.** Lo que dice del administrador («solo en diseño», «sin código») era cierto ese día. Hoy el administrador está programado en [`serrano-admin`](https://github.com/wendyhoz1125-commits/serrano-admin). Las reglas vigentes están en el [README](../README.md#reglas-de-negocio) y en [Flujos de la plataforma](flujos-plataforma.md).

## Cómo se revisó

| Parte | Cómo | Alcance |
| --- | --- | --- |
| Vendedor y comprador | En localhost, con clics reales y sesión de prueba | Unas 49 pantallas y los recorridos de publicar, responder ofertas, visitar, ofertar, pagar, cerrar, desistir, comprar en proyecto, crédito, seguro, agenda y mensajes |
| Administrador | Solo en el diseño: todavía no hay código | 109 de 188 láminas leídas. Las otras 79 son sobre todo acceso, correos, estados vacíos, portales, asistencia y sedes; se revisó su título, no su contenido |
| Regla de referencia | `docs/flujos-plataforma.md` | Los 13 flujos y las decisiones confirmadas |

No hubo errores en la consola. Los fallos son de lógica y de contenido. Parte de lo que falta (datos que no se guardan) se debe a que la app es una demostración sin servidor; se marca como **demo**.

Prioridad: **Alta** = afecta dinero, un compromiso legal o corta el flujo. **Media** = confunde o contradice una regla. **Baja** = texto o datos de ejemplo.

## Conclusión

Cinco problemas explican casi todo lo demás:

1. **El cliente publica solo y el administrador revisa a mano.** Son dos procesos distintos para lo mismo.
2. **El saldo cobra dinero que pone el banco** y se puede pagar sin aceptar los costos.
3. **Los proyectos mezclan dos procesos de compra**: la oferta de usados y la separación de unidad, con cifras distintas.
4. **El vendedor no tiene cierre**: no ve los costos por aceptar, ni el registro, ni el dinero que recibe.
5. **El crédito pide los documentos en un orden distinto** en la regla, en el cliente y en el administrador.

## 1. Contradicciones

| # | Qué se contradice | Dónde | Lado | Prioridad | Arreglo |
| --- | --- | --- | --- | --- | --- |
| C1 | Publicar dice «Todo es automático, sin esperar una revisión», pero otras pantallas dicen «Revisión, 1 a 2 días hábiles», «Serrano aprobó tu publicación» y «te contactamos durante la revisión». | `crear-inmueble.tsx:1919` frente a `:1074`, `:1286`; `crear-proyecto.tsx:600`; `home-vendedor.tsx:350`; `vender/estado/[id]/page.tsx:122`; `lib/ofertas.ts:178` | Cliente | Alta | Quitar la revisión humana de textos y etapas |
| C2 | El administrador aprueba cada documento y cada publicación a mano; la regla dice que valida la IA. La IA «solo sugiere: decide el asesor». | Admin 2.1, 2.2, 2.3, 6.1 a 6.8, 12.1, 16.5, 16.8 | Admin | Alta | Convertir la revisión en bandeja de excepciones |
| C3 | Al firmar, el cliente queda publicado. En el administrador hay que registrar la firma, «Pasar al inventario» y agendar fotos. | Admin 6.4, 12.2, 12.3, 18.2 | Admin | Alta | La firma publica; el inventario se crea solo |
| C4 | El dueño edita y el cambio se aplica al validarse; el administrador lo aprueba a mano. | Admin 12.5 a 12.10 | Admin | Media | Dejar un historial de cambios y solo los fallidos |
| C5 | El saldo cobra $ 1.068.000.000 (89 %) por PSE o tarjeta aunque $ 800.000.000 los financia el banco. Lo propio serían $ 268.000.000, más los gastos del comprador. | `/cierre/of-004/saldo`; `lib/cierre.ts`. Admin 7.7 y 7.13 ya lo separan | Cliente | Alta | Cobrar saldo propio + gastos; mostrar el crédito aparte |
| C6 | La liquidación es obligatoria, pero «Continuar» en Mis ofertas abre el pago del saldo sin que nadie la valide ni la acepte. | `exige-paso.tsx` no la comprueba | Cliente | Alta | Agregar «costos aceptados» como paso exigido |
| C7 | `/cierre/of-005/pago` abre el pago del 10 % sin haber firmado la promesa. | `cierre/[id]/pago/page.tsx:23` solo exige el apartado | Cliente | Alta | Exigir la firma |
| C8 | La calculadora del vendedor no suma el IVA de la comisión: muestra 6,27 % y con IVA es 7,22 %. En $ 1.250.000.000 son $ 11.875.000 menos de lo prometido. | `calcular-recibes.tsx` frente a `lib/cierre.ts` | Cliente | Alta | Sumar el IVA en línea aparte |
| C9 | Notaría: la calculadora usa 0,54 % en total (0,27 % cada uno); la liquidación y el administrador, 0,27 % «por mitades». Además, el giro al vendedor no descuenta su mitad. | `calcular-recibes.tsx:24`, `lib/cierre.ts:90` y `giroAlVendedor`; admin 5.10, 7.12 | Ambos | Alta | Un solo valor, tomado de la configuración |
| C10 | Impuesto y registro del comprador: 1 % en la liquidación; 1,67 % + 0,5 % en la configuración. | `lib/cierre.ts`; admin 7.12 frente a 5.10 | Ambos | Alta | Igual que C9; lo confirma el abogado |
| C11 | Proyecto: la ficha simula separación del 1 % y 36 cuotas; la compra cobra 2 % y 24 cuotas; la constructora define un valor fijo ($ 5.000.000) y sus cuotas, que nadie usa. | `payment-simulator.tsx:14`, `lib/proyecto-compra.ts`, `crear-proyecto.tsx:311` | Cliente | Alta | La ficha y la compra leen el plan del proyecto |
| C12 | En proyectos se hace una oferta como en usados (monto, 1 %, 10 %, notaría), y al enviarla aparece «Separar esta unidad», que es otro proceso. El administrador también tiene los dos. | `/oferta/parque-canaveral`; vendedor p6 a p8; admin 7.6 frente a 11.14 | Ambos | Alta | Un solo proceso: oferta por la unidad → separación → contrato → cuotas. Sin 1 %, 10 % ni promesa |
| C13 | Crédito: la regla pide documentos al solicitar; el cliente dice «los subes cuando tu viabilidad esté aprobada»; el administrador los revisa antes de aprobar. | `credit-detail.tsx:67`, `credit-list.tsx:233`; admin 8.1 | Ambos | Alta | Pedirlos al solicitar y que los revise la IA; quitar esa revisión de 8.1 y 8.2 |
| C14 | Crédito: el cliente elige el banco al inicio y recibe una sola respuesta; el administrador le envía dos entidades para elegir. | `/creditos/opciones`; admin 8.3, 8.9 frente a 8.12 | Ambos | Media | Definir uno (recomendado: el asesor trae opciones) |
| C15 | Al aceptar una oferta: el aviso dice que las demás «quedan en espera»; la lista dice «se cierran». | `vender/ofertas/[id]/page.tsx:112` | Cliente | Media | «Quedan en espera hasta que paguen el 1 %» |
| C16 | Plazo de la contraoferta: 48 horas en la notificación, 3 días en la oferta y 5 en la configuración. | `lib/notificaciones.ts:63`; admin 7.3 frente a 5.11 | Ambos | Media | 3 días calendario en todas partes |
| C17 | Pago en proceso: «48 horas para completar»; la regla da 3 y 5 días hábiles. | `payment-flow.tsx:432` | Cliente | Media | Usar el plazo del paso |
| C18 | Vigencia de la oferta: se elige 3, 5, 7 o 10 días, pero textos y administrador dicen 5 fijos. | Etapas, oferta vencida; admin 5.11, 7.1 | Ambos | Media | Mostrar la vigencia elegida |
| C19 | Recordatorio de visita: «una hora antes» en unas pantallas y «dos horas antes» en otras. | `agenda-view.tsx:486` y `:565`; `visit-status.tsx:81`; admin 9.4, 9.9 | Ambos | Baja | Dos horas |
| C20 | Promesa sin firmar: la configuración dice «se cierra la oferta»; la regla dice que es desistimiento de quien incumple. | Admin 5.11 frente a 7.6 | Admin | Media | Corregir 5.11 |
| C21 | El correo dice «cerramos tu oferta» al recibir el desistimiento; el caso sigue en revisión 2 días hábiles. | Admin 7.17 frente a 7.14 | Admin | Media | «Recibimos tu solicitud» y resultado después |
| C22 | El vendedor que desiste ve «Desistir de la compra» y motivos de comprador: «Encontré otro inmueble», «No puedo pagar», «Me negaron el crédito». | `desistimiento.tsx:132` | Cliente | Media | Título y motivos según el rol |
| C23 | Tras firmar escrituras el vendedor ve «Vendida»; la regla y el administrador esperan registro, desembolso, giro y entrega. | `/vender/ofertas/reserva-de-piedecuesta/p8` | Cliente | Alta | Usar los estados de cierre |
| C24 | En Seguros, «Activas» cuenta solicitudes en curso, y las pólizas activas salen en «Aprobadas». | `seguro-list.tsx:304` | Cliente | Media | «En trámite» y «Pólizas activas» |
| C25 | Documentos por inmueble: el cliente y el administrador piden 5 (con escritura pública); la regla, 4. | Publicar paso 4; admin 2.3 | Ambos | Baja | Dejar 5 y corregir la regla |
| C26 | Los estados no se llaman igual: Publicado / Apartado en el cliente; Disponible / Reservado / Arrendado en el inventario; Agenda fotos en publicaciones. | Admin 11.1, 11.4, 18.1 | Admin | Media | Una sola lista de estados, sin Arrendado ni «En arriendo» |
| C27 | La comisión aparece en 2,5 % dentro del contrato; la configuración tiene 5 / 3 / 3,33 / 2 %. | Admin 18.7 frente a 5.9 | Admin | Baja | El contrato toma el dato de comisiones |

### Datos de ejemplo que se contradicen (prioridad baja)

- Camila compra y vende los mismos inmuebles (Terrazas de Ruitoque, Villa Campestre) y tiene varias ofertas abiertas en Los Cámbulos; la regla prohíbe ambas cosas.
- Villa Campestre está publicada en $ 735 M y negociada en $ 980 M.
- Inmuebles en ajustes, revisión o rechazados salen a la venta en Usados.
- La agenda tiene visitas de «Casa en Cabecera» y «Lote en Piedecuesta», que no son publicaciones suyas.
- La cita en notaría es el 29 de diciembre para un caso y el 18 para otro, y todo el calendario está fijo en noviembre de 2026.
- El mismo inmueble tiene otro comprador, precio y entrega en el administrador. Reserva de Piedecuesta: Constructora Altos, entrega junio de 2027 o de 2028; en el cliente, Constructora Prisma, diciembre de 2027.

## 2. Redundancias

| # | Qué se repite | Lado | Prioridad | Arreglo |
| --- | --- | --- | --- | --- |
| R1 | La visita se elige en la ficha y otra vez en el paso 1 del asistente. | Cliente | Media | La ficha lleva directo a confirmar |
| R2 | Dos pantallas para firmar el corretaje, con pasos distintos: el final de publicar y `/vender/contrato`. | Cliente | Media | Una sola |
| R3 | Tres entradas al crédito: `/financiacion`, `/creditos/opciones` y `/creditos/nueva`. | Cliente | Media | Simular → solicitar |
| R4 | «Ver estado» y «Ver detalle» abren la misma página en créditos y seguros. | Cliente | Baja | Un botón |
| R5 | Las etapas del vendedor se cuentan de tres formas (3, 4 y 6 pasos) y las de la oferta se explican varias veces. | Cliente | Media | Un componente y una lista |
| R6 | La revisión está tres veces: 2.3, 6.x y 12.x / 16.8. | Admin | Alta | Una sola pantalla de excepción |
| R7 | Dos inicios (2.1 y 2.9) y dos inicios vacíos (10.6 y 10.25). | Admin | Media | Dejar el de excepciones |
| R8 | El desembolso se confirma en 7.13 y en 8.12. | Admin | Media | Solo en el cierre; el crédito lo muestra |
| R9 | El contrato se edita por publicación y también en general. | Admin | Media | Solo el general, con variables |
| R10 | Tablero del asesor (7.15), alertas (2.9) y pendientes de cada módulo muestran las mismas tareas. | Admin | Media | Una bandeja con filtros |

## 3. Huecos

| # | Qué falta | Lado | Prioridad | Arreglo |
| --- | --- | --- | --- | --- |
| H1 | El vendedor no tiene pantalla para aceptar la liquidación; solo existe un enlace de demostración del lado del comprador. | Cliente | Alta | Vista de liquidación del vendedor |
| H2 | El vendedor no ve registro, desembolso, giro ni entrega, ni cuánto recibe. Ese desglose («Girado al vendedor», comisión y retención) sí existe, pero lo ve el comprador (`notaria.tsx`, `CierreFinal`). | Cliente | Alta | Pasar el desglose al vendedor; al comprador, solo el avance |
| H3 | Al vendedor no se le guarda la oferta aceptada: la lista y el inicio vuelven a «Nueva» y piden responderla. **Demo** | Cliente | Alta | Guardar la decisión |
| H4 | Lo recién publicado no aparece en Mis inmuebles. **Demo** | Cliente | Alta | Guardar la publicación |
| H5 | Tras pedir desistir, Mis ofertas sigue en «Aceptada · Continuar». **Demo** | Cliente | Alta | Estado «Desistimiento en revisión» y bloquear pagos |
| H6 | La unidad separada no aparece en Mis ofertas ni en el inicio; solo se vuelve por su enlace. | Cliente | Alta | Sección «Mis compras en proyecto» |
| H7 | La unidad se elige por tipología, torre y piso, sin número; el vendedor ve «apto 1204» y el administrador «RP-102». | Cliente | Alta | Elegir unidad del inventario |
| H8 | «Continuar con mi crédito» lleva al simulador, no a una solicitud unida a la compra. | Cliente | Alta | Solicitud con el inmueble y el monto llenos |
| H9 | El crédito se pide tras la promesa, pero debe estar aprobado 15 días antes. Con escrituras a 30 días quedan muy pocos días. | Ambos | Alta | Avisar al ofertar; exigir preaprobación en 30 días |
| H10 | En las láminas leídas no hay dónde atender: identidad fallida 3 veces, matrícula duplicada, documento con 2 rechazos ni embargo. El cliente promete que un asesor lo revisa. | Admin | Alta | Tipos de caso en la bandeja de excepciones |
| H19 | El dueño no puede pedir la sesión de fotos, y el administrador no define en qué ciudades se presta. | Ambos | Media | Botón al crear, editar y en el listado; interruptor por ciudad en Zonas geográficas |
| H11 | Un inmueble apartado, y uno propio, muestran «Hacer una oferta» y «Agendar visita». La oferta se bloquea en el paso siguiente. | Cliente | Media | Mostrar el estado en la ficha y quitar los botones |
| H12 | Se pudo pedir otra visita a Los Cámbulos aunque la agenda ya mostraba una pendiente: solo se revisan las hechas desde el formulario. | Cliente | Media | Revisar toda la agenda |
| H13 | Las pestañas de Configuración no incluyen contrato, comisiones, gastos, plazos ni documentos; solo se llega por la lista de pendientes. | Admin | Media | Agregarlas |
| H14 | La tabla de avisos no cubre inmueble sin asesor, pago fallido, tarea vencida, liquidación por validar ni desistimiento. | Admin | Media | Agregar esas filas |
| H15 | La oferta en espera no tiene pantalla propia para quien ofertó: falta comprobar qué ve y si puede retirarla. | Cliente | Media | Estado «En espera» |
| H16 | El correo es opcional en el contacto del dueño aunque por ahí llegan contrato y avisos. | Cliente | Media | Tomarlo de la cuenta |
| H17 | El precio de referencia al publicar siempre es de «Cabecera, 120 m²», y la zona siempre es urbana. **Demo** | Cliente | Media | Dato del servidor |
| H18 | Fuera de turno y sin guardia (4 días por semana en el ejemplo) los contactos quedan sin asignar. | Admin | Media | Asignación automática al siguiente turno |

## 4. Decisiones

Respondidas el 21 de diciembre de 2026 (D6 queda para el abogado).

| # | Pregunta | Decisión |
| --- | --- | --- |
| D1 | ¿La publicación es automática? | Sí. La IA valida, el dueño firma y se publica; el equipo solo ve excepciones |
| D2 | ¿Se mantienen las sesiones de fotos? | Sí, como servicio opcional y siempre gratis. Se pide al crear o editar el inmueble, o desde el listado de inmuebles. Solo en las ciudades que el administrador habilite. No frena la publicación |
| D3 | ¿Se negocia el precio en proyectos? | Sí. Primero la oferta por una unidad; si la constructora acepta, se separa con ese precio. La unidad se bloquea solo al pagar la separación |
| D4 | ¿Cuándo van los documentos del crédito? | Al solicitar. Los revisa la IA, no el administrador |
| D5 | ¿Quién define el banco? | El asesor trae opciones; el cliente indica su preferencia y elige |
| D6 | ¿Qué porcentajes de notaría, impuesto y registro se usan? | **Pendiente del abogado.** Mientras tanto, un solo valor de ejemplo tomado de la configuración |
| D7 | ¿Qué cambia con exclusividad? | Misma comisión y plazo. Sale destacado y el dueño no puede venderlo por fuera durante el contrato |
| D8 | ¿Qué módulos extra entran en la primera versión? | Clientes y embudos, y turnos y asistencia. **Arriendos no: solo se vende**; se quitan del administrador |
| D9 | ¿Qué tipos de usado se publican? | Casa, apartamento, lote, local comercial y oficina, igual en ambos lados |

Siguen abiertos los pendientes de terceros: 10 % tras la promesa (P1), montos máximos de PSE y tarjeta (P2, importante por C5), identidad (P3), textos legales (P4) y conservación de datos (P5).

## 5. Flujo propuesto

### Vendedor

1. Publica: datos → documentos → la IA valida → firma → **Publicado**. Sin etapa «Revisión».
2. Recibe ofertas y responde. Al aceptar, las demás quedan en espera.
3. Cierre en una sola pantalla: apartado → promesa → **acepta costos** → notaría → registro → **dinero recibido** → entrega.

### Comprador de usado

1. Ficha → visita (un solo selector) → oferta con vigencia y forma de pago.
2. Si usa crédito, la solicitud nace unida a la oferta desde que la aceptan, no después de la promesa.
3. Apartado → promesa firmada → 10 % → **acepta costos** → **saldo propio + gastos** → notaría → registro → entrega.

### Comprador en proyecto

1. Elige unidad del inventario y ve el plan real de la constructora.
2. Oferta por esa unidad (o acepta el precio) → la constructora responde → separa con el precio acordado → firma → cuotas → crédito → costos → entrega. Sin 1 % ni 10 %. La unidad se bloquea al separar.
3. La compra aparece en «Mis compras» y en el inicio.

### Administrador y asesor

| Hoy | Propuesto |
| --- | --- |
| Inicio con publicaciones por revisar | Inicio con excepciones, tareas vencidas e inmuebles sin asesor |
| Revisar y aprobar cada publicación | Bandeja de casos: identidad, matrícula duplicada, documento con 2 rechazos, embargo, pago fallido |
| Registrar firma → pasar al inventario → fotos | Automático; fotos gratis y opcionales, solo en las ciudades habilitadas |
| Aprobar cambios del dueño | Historial de cambios |
| Contrato por publicación | Contrato general con comisiones y plazos de la configuración |
| Ofertas de proyectos con 1 % y 10 % | Oferta por unidad, luego separación, contrato y cuotas |
| Inventario con arriendos | Solo venta |
| El asesor revisa los documentos del crédito | La IA los revisa; el asesor gestiona con las entidades y carga las opciones |

Tareas humanas que sí quedan: validar la liquidación, responder créditos y seguros, revisar desistimientos, confirmar el desembolso y atender excepciones.

## 6. Orden sugerido

| Bloque | Qué incluye | Lado | Depende de |
| --- | --- | --- | --- |
| 1. Dinero y cierre (**hecho el 21 de diciembre de 2026**) | C5 a C10, C22, C23, H1, H2, H5 | Cliente | D6 solo para los porcentajes |
| 2. Publicación automática y fotos | C1 a C4, C26, R6, R7, R9, H10, H19, quitar arriendos, exclusividad | Ambos | Resuelto |
| 3. Proyectos | C11, C12, H6, H7 | Ambos | Resuelto |
| 4. Crédito | C13, C14, R3, H8, H9 | Ambos | Resuelto |
| 5. Plazos y textos (**hecho el 21 de diciembre de 2026**) | C15 a C22, C24, C25, C27 | Ambos | — |
| 6. Duplicados y continuidad (**hecho el 21 de diciembre de 2026**) | R1, R2, R4, R5, R8, R10, H3, H4, H11 a H18 | Ambos | — |
| 7. Datos de ejemplo (hecho) | Un mismo caso contado igual en cliente y administrador | Ambos | Bloques 1 a 3 |

### Bloque 1: cómo quedó

- **Porcentajes:** todos salen de `lib/gastos.ts` (notaría 0,27 % cada parte, impuesto 1,67 % y registro 0,5 %, retención 1 %, IVA 19 %). Los de notaría, impuesto y registro son de ejemplo hasta que responda el abogado: se cambian en ese archivo.
- **Saldo:** el comprador paga su saldo propio más sus gastos; el crédito lo gira el banco al vendedor después del registro.
- **Orden:** la promesa firmada abre el pago del 10 %; los costos validados y aceptados por ambos abren el saldo.
- **Vendedor:** acepta los costos, ve cuánto recibe y sigue registro, desembolso, giro y entrega. «Vendida» y «Comprada» aparecen solo con la entrega.
- **Desistimiento:** título y motivos según el rol; se ve en listas y detalle, y pausa pagos y firmas.
- **Demo:** las dos partes no comparten datos; lo que hace la otra se simula con enlaces «Demostración».

### Bloque 2: cómo quedó

El cliente quedó en código y en diseño. El administrador, solo en diseño (no tiene código).

- **Publicación:** la IA valida, el propietario firma y se publica en ese momento. El estado «En revisión» pasó a llamarse «Validación».
- **Excepciones:** el equipo las ve en una sola pantalla, el Inicio del administrador (2.1): embargo, documento con 2 rechazos, matrícula repetida, identidad fallida 3 veces, cambio que no pasó y pago fallido. Cada caso pide responsable y motivo. Nadie puede publicar a mano con un embargo.
- **Inventario:** el inmueble se crea solo al firmar.
- **Cambios de propietarios:** se validan y se aplican al instante; queda el historial y solo se atienden los que no pasan.
- **Contrato:** solo existe el general, con variables y exclusividad. No se edita por publicación.
- **Fotos:** el propietario pide la sesión al crear, al editar o desde su lista (`lib/fotos.ts`). El administrador marca las ciudades en Zonas geográficas (5.2). Las ciudades actuales son de ejemplo: Bucaramanga, Floridablanca y Girón.
- **Exclusividad:** misma comisión y plazo; el inmueble sale de primero en la búsqueda y no se puede vender por fuera durante el contrato.
- **Estados:** una sola lista en ambos lados: Borrador, Validación, Ajustes, Contrato, Publicado, Oculta, Apartada, Vendida, Vencida, Retirada y Rechazado. Ya no hay arriendos.
- **Láminas del administrador retiradas por repetidas:** 2.9, 10.6, 12.1, 12.2, 12.3, 12.7, 12.8 y 16.8. Los números de láminas de este informe son los de antes del bloque.

### Bloque 3: cómo quedó

El cliente quedó en código y en diseño. El administrador, solo en diseño.

- **Un solo proceso por unidad:** oferta por la unidad, revisión, separación, contrato de la unidad, cuotas y entrega. En proyectos ya no hay 1 %, 10 % ni promesa.
- **Un solo plan de pagos:** cada proyecto define separación, cuota inicial y cuotas (`plan` en `lib/data.ts`). Lo leen la ficha, el simulador, la compra, el contrato y la constructora. Los valores actuales son de ejemplo.
- **Precio:** al precio publicado la persona pasa directo a la separación. Si ofrece otro, la constructora acepta, contraoferta (hasta 3) o rechaza.
- **Bloqueo:** la unidad se bloquea solo cuando se paga la separación. El proyecto sigue publicado.
- **Unidades:** se elige un apartamento numerado del inventario y se nombra igual en todas partes: «Tipo B · Torre 1, apto 804».
- **Compras en proyecto:** salen en Mis ofertas y en el inicio del comprador. Una persona puede tener varias compras en el mismo proyecto, una por unidad.
- **Administrador:** ficha con el plan y el comprador de cada unidad (11.10), oferta (11.14a), contrato (11.14b) y cuotas (11.14). La 7.6 quedó solo para usados.
- **Inventario de ejemplo:** la numeración es una regla de la demostración (`inventario()` en `lib/ofertas.ts`). El precio de los pisos altos lo define cada proyecto (`pisosAltos` en `lib/data.ts`).

### Bloque 4: cómo quedó

El cliente quedó en código y en diseño. El administrador, solo en diseño.

- **Un solo camino:** simular y luego solicitar. La página de opciones es informativa y ya no pide escoger banco.
- **Documentos al solicitar:** la solicitud tiene 6 pasos y el quinto son los documentos. La IA los revisa al subirlos; a los 2 rechazos ayuda el asesor. En la demostración la revisión es simulada.
- **Varias entidades:** el asesor registra las opciones (8.3) y la persona elige una y acepta sus condiciones. Si no acepta ninguna, la solicitud se cierra con su motivo.
- **Etapas:** Enviada, Revisión, Respuesta y Aceptación, iguales en cliente y administrador.
- **Unido a la compra:** la solicitud nace con el inmueble y el monto. La compra muestra la tarjeta «Tu crédito» con el tiempo que queda para tramitarlo.
- **Aviso al ofertar:** el crédito debe estar aprobado 15 días antes de las escrituras. Con crédito, 30 días solo se permite con preaprobación.
- **Desembolso (R8):** se confirma una sola vez, en el cierre (7.13). El crédito solo lo muestra.
- **Datos de ejemplo:** entidades, tasas, cuotas y vigencia de las opciones.

### Bloque 5: cómo quedó

Los plazos del código están en `lib/plazos.ts`; los del administrador, en 5.11.

| Qué | Plazo | Si no se cumple |
|---|---|---|
| Oferta | 3, 5, 7 o 10 días calendario, los elige el comprador | Vence sola |
| Contraoferta | 3 días calendario | Vence sola |
| Apartado (1 %) | 3 días hábiles | Se libera el inmueble |
| Promesa y 10 % | 5 días hábiles | Desistimiento de quien no cumplió |
| Saldo propio | 2 días hábiles antes de la firma | Se reprograma una vez |
| Respuesta del asesor | 2 días hábiles | Se reasigna |
| Respuesta del dueño a una visita | 1 día hábil | La atiende el asesor |
| Recordatorio de visita | Un día y dos horas antes | — |

- **C15:** al aceptar una oferta, las demás quedan en espera hasta que se pague el 1 %.
- **C17:** un pago en proceso usa el plazo de su paso; ya no hay 48 horas.
- **C18:** la oferta muestra la vigencia elegida y la fecha en que vence.
- **C21:** el correo 7.17 solo confirma que se recibió la solicitud; el resultado va en otro correo (7.17b).
- **C24:** Seguros separa «En trámite» y «Pólizas activas».
- **C25:** son 5 documentos por inmueble. La regla ya lo decía así.
- **C27:** el contrato usa la variable `{comision}`, que sale de Configuración, Comisiones.
- **Confirmado:** el dueño tiene 1 día hábil para responder una visita (antes decía «Vence en 6 horas»).

### Bloque 6: cómo quedó

- **R1:** la ficha elige el día y la hora; el siguiente paso solo confirma quiénes van.
- **R2:** hay una sola pantalla para firmar el contrato de corretaje, venga del asistente o de «Mis inmuebles».
- **R4:** cada solicitud de crédito o seguro tiene un solo botón de detalle.
- **R5:** la publicación tiene cinco etapas en todas partes: Datos, Documentos, Validación, Contrato y Publicado (`lib/etapas.ts`).
- **R10:** el asesor tiene una sola bandeja, «Mis tareas» (7.15). Cada módulo abre la misma lista con su filtro.
- **H3:** la respuesta del vendedor a una oferta queda guardada y cambia la lista, el inicio y las demás ofertas.
- **H4:** lo que se publica aparece en «Mis inmuebles», en el inicio y en su pantalla de estado.
- **H11:** un inmueble apartado o propio no deja pedir visita ni ofertar.
- **H12:** si ya hay una visita abierta, la ficha la muestra; al cancelarla se puede pedir otra.
- **H13:** Configuración tiene 11 pestañas. Se suman Contrato, Comisiones, Gastos, Plazos y Documentos (5.12, lámina nueva). Se quitó «Ajustes generales», que no llevaba a nada.
- **H14:** Avisos suma inmueble sin asesor, pago fallido, tarea vencida, liquidación por validar y desistimiento.
- **H15:** el comprador ve cuándo su oferta queda en espera, y retirarla o aceptar una contraoferta queda guardado.
- **H16:** el correo es obligatorio para quien publica y para cada dueño que firma.
- **H17:** el precio de referencia y la zona urbana o rural salen de los datos del inmueble. Los valores son de ejemplo.
- **H18:** si un contacto llega sin turno ni guardia, se asigna solo a quien abre el siguiente turno en esa zona.
- **R8** ya estaba en el bloque 4.

**Confirmado:** la regla de H18, a quién llega cada aviso de H14 y la lista de documentos de 5.12, sin el poder.

### Bloque 7: cómo quedó

El cliente se ve el 8 de noviembre de 2026 y el administrador el 25, por eso un mismo caso puede ir más adelantado en el administrador. Estos son los casos que usan las dos plataformas:

| Caso | Datos | En el cliente (8 nov.) | En el administrador (25 nov.) |
|---|---|---|---|
| Casa Los Cámbulos | $ 890 M, SR-1042, de Gloria Ortega | Camila ofreció $ 850 M | Acordada en $ 875 M; escrituras el 29 de diciembre |
| Casa Terrazas de Ruitoque | $ 1.250 M, SR-0131, de Camila | Mariana Torres ofrece $ 1.200 M | Aceptada; falta el apartado de $ 12 M |
| Casa Altos del Jardín | $ 620 M, de Camila | Ricardo Salas apartó en $ 605 M | Falta la firma de Camila en la promesa |
| Apartamento Parque San Pío | $ 590 M, de Camila | Paula Serna firmó la promesa en $ 585 M | — |
| Casa San Juan de Girón | $ 735 M, de Camila | Ajustes | Ajustes |
| Casa en Pie de Cuesta | $ 640 M, de Camila | Falta firmar el contrato | Falta firmar el contrato |
| Casa Pan de Azúcar | $ 980 M, de Camila | Rechazada por embargo | Rechazada por embargo |
| Casa Lagos del Cacique | $ 980 M, SR-0142, de Rodrigo Mantilla | Aceptaron su oferta de $ 950 M; falta el apartado | No se apartó a tiempo: publicada otra vez |
| Apartamento Cabecera | $ 420 M, SR-0138, de Jorge Pardo | Oferta de Camila rechazada | Ana Torres ofrece $ 410 M |
| Reserva de Piedecuesta | Desde $ 345 M, Constructora Prisma | Entrega en diciembre de 2027 | Igual |

- Camila ya no compra lo mismo que vende, y tiene una sola oferta abierta por inmueble.
- Lo que Camila aún no ha publicado no aparece en Usados.
- La agenda de Camila solo tiene visitas a su casa publicada, y visitas suyas a inmuebles de otros dueños.
- Hay una sola cita en la notaría: 29 de diciembre, 10:00 a. m., Notaría Segunda de Floridablanca.
- Quien ya apartó un inmueble ve «Ver mi compra» en la ficha.
- Las solicitudes de crédito y seguro tienen fechas anteriores al 8 de noviembre y se unen a compras que existen.
- **Excepción a propósito:** la oferta de ejemplo «Enviada» por Los Cámbulos no bloquea el formulario, para poder probarlo.

Con esto quedan hechos los siete bloques. Falta que el abogado entregue los porcentajes de notaría, impuesto y registro.

### Decisiones confirmadas el 22 de diciembre de 2026

| Tema | Decisión |
|---|---|
| Respuesta del dueño a una visita | 1 día hábil; después la atiende el asesor |
| Contacto sin turno ni guardia | Se asigna solo a quien abre el siguiente turno en la zona |
| Fotógrafo al empezar | Área metropolitana de Bucaramanga: Bucaramanga, Floridablanca, Girón y Piedecuesta. El administrador lo cambia en Zonas |
| Compras en un proyecto | Varias por persona, una por unidad. Cada una lleva su separación, contrato, cuotas y crédito |
| Quién publica | Solo el dueño. No se publica con poder. Si hay varios dueños, firman todos. En proyectos publica el representante legal de la constructora |
| Precio por piso | Lo define cada proyecto al crear sus grupos de pisos |
| Avisos nuevos | Sin asesor y tarea vencida, al director. Pago fallido y liquidación, al asesor. Desistimiento, a quienes resuelven excepciones |
| Botones de cada excepción | Quedan como están |
| Tipos de cuenta | Propietario y constructora. Lo que decía «inmobiliaria» es constructora, con la misma comisión (3,33 % urbano, 2 % rural), y es la que se aplica a los proyectos. «Publicar proyecto» solo lo ve la constructora |
