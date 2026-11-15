/* Notificaciones de ejemplo de la cuenta de demostración. */

export type CategoriaNotificacion = "visitas" | "ofertas" | "publicaciones" | "credito"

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
}

export const categorias: Record<CategoriaNotificacion, string> = {
  visitas: "Visitas",
  ofertas: "Ofertas",
  publicaciones: "Publicaciones",
  credito: "Crédito",
}

export const notificaciones: Notificacion[] = [
  {
    id: "n-visita-nueva",
    categoria: "visitas",
    titulo: "Nueva solicitud de visita",
    detalle:
      "Mariana Torres quiere ver Casa Los Cámbulos el sábado 14 a las 10:00 a. m.",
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
      "$ 1.200.000.000 por Casa Terrazas de Ruitoque. Respóndela antes del 15 de noviembre.",
    cuando: "Hoy · 8:40 a. m.",
    grupo: "Hoy",
    href: "/plataforma/vender/ofertas/casa-terrazas-de-ruitoque",
    nueva: true,
  },
  {
    id: "n-ajustes",
    categoria: "publicaciones",
    titulo: "Serrano pidió 2 ajustes",
    detalle:
      "Casa Villa Campestre necesita nuevas fotos y un certificado de tradición reciente antes de publicarse.",
    cuando: "Ayer · 4:30 p. m.",
    grupo: "Ayer",
    href: "/plataforma/publicar/ajustes/casa-villa-campestre",
  },
  {
    id: "n-contraoferta",
    categoria: "ofertas",
    titulo: "Respondieron tu oferta",
    detalle: "El vendedor te hizo una contraoferta. Tienes 48 horas para responder.",
    cuando: "Ayer · 11:05 a. m.",
    grupo: "Ayer",
    href: "/plataforma/mis-ofertas",
  },
  {
    id: "n-visita-confirmada",
    categoria: "visitas",
    titulo: "Visita confirmada",
    detalle: "Tu visita a Apartamento Alameda 5 es el lunes 9 a las 3:00 p. m.",
    cuando: "6 nov. · 2:18 p. m.",
    grupo: "Antes",
    href: "/plataforma/agenda",
  },
  {
    id: "n-publicado",
    categoria: "publicaciones",
    titulo: "Tu inmueble ya está publicado",
    detalle: "Casa Los Cámbulos aprobó la revisión y ya aparece en la web.",
    cuando: "2 nov. · 10:00 a. m.",
    grupo: "Antes",
    href: "/plataforma/ventas/casa-los-cambulos",
  },
  {
    id: "n-credito",
    categoria: "credito",
    titulo: "Tu simulación de crédito está lista",
    detalle: "Revisa la cuota y sube tus documentos para seguir con la solicitud.",
    cuando: "1 nov. · 5:45 p. m.",
    grupo: "Antes",
    href: "/plataforma/financiacion",
  },
]
