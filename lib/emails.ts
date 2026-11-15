/* Plantillas de los correos transaccionales de Serrano Inmobiliaria.
   Cada una devuelve asunto, vista previa, HTML (estilos en línea, apto para clientes de correo)
   y versión en texto plano. El envío real se conecta cuando exista el servidor. */

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://serrano-inmobiliaria.com"
const LOGO_URL = `${SITE_URL}/brand/logo-serrano-inmobiliaria.png`
const CONTACT_MAIL = "contacto@serrano-inmobiliaria.com"
const CONTACT_PHONE = "+57 322 202 3280"
const ADDRESS = "Carrera 29 #45-45, Bucaramanga, Santander"

export type Email = {
  subject: string
  preview: string
  html: string
  text: string
}

const SANS = "Inter,Arial,Helvetica,sans-serif"
const SERIF = "'Source Serif 4',Georgia,serif"

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

const p = (t: string, extra = "") =>
  `<p style="margin:0 0 18px;font-family:${SANS};font-size:16px;line-height:26px;color:#2A2D30;${extra}">${t}</p>`
const h1 = (t: string) =>
  `<h1 style="margin:0 0 18px;font-family:${SERIF};font-size:30px;line-height:36px;font-weight:600;color:#1A1C1E">${t}</h1>`
const button = (t: string, href: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#1A1C1E;color:#FFFFFF;font-family:${SANS};font-size:16px;font-weight:600;line-height:20px;text-decoration:none;padding:14px 28px;border-radius:8px">${t}</a>`
const check = (t: string) =>
  `<tr><td style="padding:4px 0;font-family:${SANS};font-size:16px;line-height:24px;color:#2A2D30"><span style="color:#1F4D38;font-weight:700">✓</span>&nbsp; ${t}</td></tr>`

function layout(preview: string, body: string, note: string) {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#EEF0F2">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF0F2"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #D5D9DD;border-radius:12px;overflow:hidden">
<tr><td style="padding:28px 40px;border-bottom:3px solid #1A1C1E"><img src="${LOGO_URL}" alt="Serrano Inmobiliaria" width="150" style="display:block;height:auto"></td></tr>
<tr><td style="padding:36px 40px 8px">${body}</td></tr>
<tr><td style="padding:8px 40px 32px"><p style="margin:0;font-family:${SANS};font-size:14px;line-height:21px;color:#50555A">${note}</p></td></tr>
<tr><td style="background:#1A1C1E;padding:24px 40px;font-family:${SANS};font-size:14px;line-height:21px;color:#D5D9DD">
<b style="color:#FFFFFF">Serrano Inmobiliaria</b><br>${ADDRESS}<br>
<a href="mailto:${CONTACT_MAIL}" style="color:#FFFFFF">${CONTACT_MAIL}</a> · ${CONTACT_PHONE}<br>
<span style="color:#9FA5AB">Recibiste este correo porque hay una cuenta con esta dirección en Serrano Inmobiliaria.</span>
</td></tr></table></td></tr></table></body></html>`
}

const footerText = `\nSerrano Inmobiliaria\n${ADDRESS}\n${CONTACT_MAIL} · ${CONTACT_PHONE}\n`

/** Correo que recibe quien acaba de crear su cuenta. */
export function welcomeEmail({ nombre }: { nombre: string }): Email {
  const n = esc(nombre)
  const subject = `Te damos la bienvenida a Serrano Inmobiliaria, ${nombre}`
  const preview = "Tu cuenta ya está lista. Estos son tus primeros pasos."
  const loginUrl = `${SITE_URL}/acceso?modo=login`
  const body = `${h1(`Te damos la bienvenida, ${n}`)}
${p("Tu cuenta en Serrano Inmobiliaria ya está lista. Desde ella puedes comprar, vender o hacer las dos cosas, a tu ritmo y sin llamadas de por medio.")}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 24px">${check("Mira inmuebles y proyectos sin presiones")}${check("Agenda visitas y negocia desde tu cuenta")}${check("Publica tu inmueble y sube tus fotos o agenda la sesión fotográfica")}${check("Simula tu crédito y contrata tu seguro en línea")}</table>
<p style="margin:0 0 28px">${button("Entrar a mi cuenta", loginUrl)}</p>`
  const note = `¿Necesitas ayuda para empezar? Visita nuestro <a href="${SITE_URL}/ayuda" style="color:#1A1C1E;font-weight:600">centro de ayuda</a> o respóndenos este correo. Si no creaste esta cuenta, escríbenos a ${CONTACT_MAIL}.`
  const text = `Te damos la bienvenida, ${nombre}\n\nTu cuenta en Serrano Inmobiliaria ya está lista. Desde ella puedes comprar, vender o hacer las dos cosas.\n\n- Mira inmuebles y proyectos sin presiones\n- Agenda visitas y negocia desde tu cuenta\n- Publica tu inmueble y sube tus fotos\n- Simula tu crédito y contrata tu seguro en línea\n\nEntrar a mi cuenta: ${loginUrl}\n\nSi no creaste esta cuenta, escríbenos a ${CONTACT_MAIL}.\n${footerText}`
  return { subject, preview, html: layout(preview, body, note), text }
}

/** Correo con el enlace para crear una contraseña nueva (vence en 1 hora, un solo uso). */
export function resetPasswordEmail({
  nombre,
  codigo,
}: {
  nombre: string
  codigo: string
}): Email {
  const url = `${SITE_URL}/recuperar/nueva?codigo=${encodeURIComponent(codigo)}`
  const subject = "Crea una contraseña nueva para tu cuenta de Serrano"
  const preview = "Usa este enlace en la próxima hora. Solo funciona una vez."
  const body = `${h1("Crea tu contraseña nueva")}
${p(`Hola, ${esc(nombre)}. Recibimos una solicitud para cambiar la contraseña de tu cuenta. Pulsa el botón para crear una nueva.`)}
<p style="margin:0 0 24px">${button("Crear contraseña nueva", url)}</p>
${p("Este enlace vence en <b>1 hora</b> y solo se puede usar una vez.", "margin-bottom:12px")}
${p(`Si el botón no funciona, copia esta dirección en tu navegador:<br><span style="color:#50555A;word-break:break-all">${esc(url)}</span>`, "font-size:14px;line-height:21px")}`
  const note =
    "Si no pediste este cambio, ignora este correo: tu contraseña actual sigue igual y nadie puede entrar a tu cuenta sin ella."
  const text = `Crea tu contraseña nueva\n\nHola, ${nombre}. Recibimos una solicitud para cambiar la contraseña de tu cuenta.\n\nCrea una nueva aquí (vence en 1 hora y se usa una sola vez):\n${url}\n\nSi no pediste este cambio, ignora este correo: tu contraseña actual sigue igual.\n${footerText}`
  return { subject, preview, html: layout(preview, body, note), text }
}

/** Aviso de que la contraseña se cambió (con fecha, equipo y ciudad). */
export function passwordChangedEmail({
  nombre,
  fecha,
  equipo,
  ciudad,
}: {
  nombre: string
  fecha: string
  equipo: string
  ciudad: string
}): Email {
  const subject = "Cambiaste la contraseña de tu cuenta de Serrano"
  const preview = "Si fuiste tú, no tienes que hacer nada más."
  const loginUrl = `${SITE_URL}/acceso?modo=login`
  const resetUrl = `${SITE_URL}/recuperar`
  const body = `${h1("Tu contraseña se cambió")}
${p(`Hola, ${esc(nombre)}. Te confirmamos que la contraseña de tu cuenta se cambió correctamente.`)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;background:#EEF0F2;border-radius:8px"><tr><td style="padding:16px 20px;font-family:${SANS};font-size:15px;line-height:24px;color:#2A2D30">
<b>Fecha:</b> ${esc(fecha)}<br><b>Equipo:</b> ${esc(equipo)}<br><b>Ciudad:</b> ${esc(ciudad)}</td></tr></table>
${p("Por seguridad cerramos tus sesiones abiertas en otros equipos. Entra de nuevo con tu contraseña nueva.")}
<p style="margin:0 0 12px">${button("Entrar a mi cuenta", loginUrl)}</p>`
  const note = `<b>¿No fuiste tú?</b> Alguien pudo entrar a tu cuenta. <a href="${resetUrl}" style="color:#1A1C1E;font-weight:600">Crea una contraseña nueva ahora</a> o escríbenos a ${CONTACT_MAIL} para ayudarte de inmediato.`
  const text = `Tu contraseña se cambió\n\nHola, ${nombre}. La contraseña de tu cuenta se cambió correctamente.\n\nFecha: ${fecha}\nEquipo: ${equipo}\nCiudad: ${ciudad}\n\nPor seguridad cerramos tus sesiones abiertas en otros equipos.\nEntrar a mi cuenta: ${loginUrl}\n\n¿No fuiste tú? Crea una contraseña nueva ahora: ${resetUrl}\nO escríbenos a ${CONTACT_MAIL}.\n${footerText}`
  return { subject, preview, html: layout(preview, body, note), text }
}
