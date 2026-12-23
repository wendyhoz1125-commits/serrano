/* Notificaciones de ejemplo de la cuenta de demostración. */

/** Dónde se guardan las que ya se leyeron. */
export const CLAVE_LEIDAS = "serrano:notif-leidas"

export type CategoriaNotificacion =
  "visitas" | "ofertas" | "publicaciones" | "credito"

export type Notificacion = {
  id: string
  categoria: CategoriaNotificacion
  titulo: string
  detalle: string
  /** Cuándo llegó, tal como se lee en pantalla. */
  cuando: string
  grupo: "Hoy" | "Ayer" | "Antes"
  /** A dónde lleva «Ver». */
  href: string
  /** Si llega sin leer. */
  nueva?: boolean
  /** Es de la cuenta de constructora; sin esto, de la de propietario. */
  constructora?: boolean
}

export const categorias: Record<CategoriaNotificacion, string> = {
  visitas: "Visitas",
  ofertas: "Ofertas",
  publicaciones: "Publicaciones",
  credito: "Crédito",
}

export const notificaciones: Notificacion[] = [
  {
    id: "n-proyecto-visita",
    constructora: true,
    categoria: "visitas",
    titulo: "Nueva solicitud de visita",
    detalle:
      "Mariana Torres quiere ver Reserva de Piedecuesta el martes 10 a las 10:30 a. m.",
    cuando: "Hoy · 9:12 a. m.",
    grupo: "Hoy",
    href: "/plataforma/agenda",
    nueva: true,
  },
  {
    id: "n-proyecto-oferta",
    constructora: true,
    categoria: "ofertas",
    titulo: "Recibiste una oferta",
    detalle:
      "$ 460.000.000 por Tipo B · Torre 1, apto 804 de Reserva de Piedecuesta. Respóndela antes del 13 de noviembre.",
    cuando: "Hoy · 8:40 a. m.",
    grupo: "Hoy",
    href: "/plataforma/vender/ofertas/reserva-de-piedecuesta",
    nueva: true,
  },
  {
    id: "n-visita-nueva",
    categoria: "visitas",
    titulo: "Nueva solicitud de visita",
    detalle:
      "Mariana Torres quiere ver Casa Terrazas de Ruitoque el martes 10 a las 10:30 a. m.",
    cuando: "Hoy · 9:12 a. m.",
    grupo: "Hoy",
    href: "/plataforma/agenda",
    nueva: true,
  },
  {
    id: "n-oferta-nueva",
    categoria: "ofertas",
    titulo: "Recibiste una oferta",
    detalle:
      "$ 1.200.000.000 por Casa Terrazas de Ruitoque. Respóndela antes del 13 de noviembre.",
    cuando: "Hoy · 8:40 a. m.",
    grupo: "Hoy",
    href: "/plataforma/vender/ofertas/casa-terrazas-de-ruitoque",
    nueva: true,
  },
  {
    id: "n-ajustes",
    categoria: "publicaciones",
    titulo: "Tu inmueble necesita 2 ajustes",
    detalle:
      "En Casa San Juan de Girón, la matrícula no coincide con el certificado y falta una página de la escritura.",
    cuando: "Ayer · 4:30 p. m.",
    grupo: "Ayer",
    href: "/plataforma/publicar/ajustes/casa-san-juan-de-giron",
  },
  {
    id: "n-contraoferta",
    categoria: "ofertas",
    titulo: "Respondieron tu oferta",
    detalle:
      "El vendedor te hizo una contraoferta. Tienes 3 días para responder.",
    cuando: "Ayer · 11:05 a. m.",
    grupo: "Ayer",
    href: "/plataforma/mis-ofertas",
  },
  {
    id: "n-visita-confirmada",
    categoria: "visitas",
    titulo: "Visita confirmada",
    detalle: "Tu visita a Apartamento Cabecera es el lunes 9 a las 11:15 a. m.",
    cuando: "6 nov. · 2:18 p. m.",
    grupo: "Antes",
    href: "/plataforma/agenda",
  },
  {
    id: "n-publicado",
    constructora: true,
    categoria: "publicaciones",
    titulo: "Tu proyecto ya está publicado",
    detalle: "Reserva de Piedecuesta ya aparece en la web.",
    cuando: "20 oct. · 10:00 a. m.",
    grupo: "Antes",
    href: "/plataforma/proyectos/reserva-de-piedecuesta",
  },
  {
    id: "n-credito",
    categoria: "credito",
    titulo: "Tu simulación de crédito está lista",
    detalle:
      "Revisa la cuota y sube tus documentos para seguir con la solicitud.",
    cuando: "1 nov. · 5:45 p. m.",
    grupo: "Antes",
    href: "/plataforma/financiacion",
  },
]
