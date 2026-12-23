# Qué es demostración y qué falta

Todo lo que se ve funciona en el navegador, pero **nada se envía ni se guarda en un servidor**.

## Comportamiento de demostración

| Función | Hoy | Para la versión real |
| --- | --- | --- |
| Inicio de sesión y registro | Valida el formato y acepta cualquier correo con clave de 8 o más caracteres. Solo guarda el nombre. El aviso «Modo de prueba» deja entrar sin contraseña con las cuentas de ejemplo | Autenticación, verificación de correo y protección de las rutas `/plataforma`. Quitar el aviso y las cuentas de ejemplo |
| Recuperar contraseña | Solo pantallas | Envío de correo y enlace con vencimiento |
| reCAPTCHA | Casilla de prueba si no hay clave | Verificar el token en el servidor |
| Inmuebles y proyectos | Fijos en `lib/data.ts` | API y administración de contenido |
| Favoritos y visitas | `localStorage` | Guardarlos por cuenta y avisar al asesor |
| Ofertas, pagos, firmas y notaría | Simulados | Integraciones reales de pago y firma electrónica |
| Créditos y seguros | Solicitudes de ejemplo en `localStorage`. Los dos formularios llegan llenos con datos de ejemplo para revisarlos sin escribir (`inicial` en `credit-wizard.tsx` y `seguro-wizard.tsx`); en producción se quitan | Envío a las entidades y estados reales |
| Cotizadores | Tasas, porcentajes y mínimos **inventados**. Los datos de contacto no se envían ni pasan a la solicitud | Cifras confirmadas y registro del contacto |
| Chat | Sigue un guion; ningún asesor recibe los mensajes | Servidor de mensajes, asignación del asesor y aviso de fuera de horario |
| Conversaciones de la plataforma | Respuestas automáticas de ejemplo | Mensajería real |
| Correos | Solo plantillas | Servicio de envío |
| Moneda | Conversión con tasa fija (1 USD = 4.000 COP) | Tasa actualizada |
| Idioma | El selector cambia, el contenido sigue en español | Traducción del contenido |

## Cuentas de ejemplo

Ya están verificadas y se definen en `CUENTAS_EJEMPLO` (`lib/identidad.ts`). Entran con cualquier contraseña de 8 o más caracteres.

| Tipo | Correo | Persona | Qué ve |
| --- | --- | --- | --- |
| Propietario | `propietario@ejemplo.com` | Camila Rodríguez | Inmuebles, sus ofertas y visitas, y sus compras |
| Constructora | `constructora@ejemplo.com` | Andrés Prada, de Constructora Prisma | Reserva de Piedecuesta, Mirador de Floridablanca y Altos de la Colina, con sus ofertas y visitas |

Mis ofertas, créditos, seguros y conversaciones muestran los mismos ejemplos en las dos.

## Claves de `localStorage`

Todas empiezan por `serrano:` (`nombre` es la sesión; además `favoritos`, `visitas`, `agenda-pendiente`, `chat`, `conversaciones`, `creditos`, `seguros`, `avance`, `moneda`, `idioma`, `recorrido`, entre otras). Borrarlas reinicia la demostración.

## Por confirmar con Serrano

- Tasas, plazos y montos mínimos de crédito y seguros.
- Requisitos de crédito por entidad.
- Horarios de cada asesor y canal cuando no esté disponible.
- Revisión legal de la política de tratamiento de datos y los términos de uso.
- La página «Usados» muestra también inmuebles nuevos y su título dice «Inmuebles en venta».

## Acordado para la versión final

- El asesor asignado al inmueble atiende el chat y responde en máximo 2 días hábiles.
- La recuperación de contraseña se incluye.
- La vista de administrador está programada como demostración, en el proyecto aparte [`serrano-admin`](https://github.com/wendyhoz1125-commits/serrano-admin). Todavía no comparte datos con este sitio.
