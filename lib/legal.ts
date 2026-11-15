/* Borrador: el texto legal definitivo lo entrega el área jurídica de Serrano. */
export type Seccion = { id: string; titulo: string; parrafos: string[] }
export type Documento = {
  slug: "politica-de-datos" | "terminos-de-uso"
  titulo: string
  corto: string
  intro: string
  actualizado: string
  secciones: Seccion[]
}

export const politica: Documento = {
  slug: "politica-de-datos",
  titulo: "Política de tratamiento de datos",
  corto: "Política de privacidad",
  intro:
    "Así cuidamos la información personal que nos compartes en el sitio, la plataforma y el chat con un asesor.",
  actualizado: "Noviembre de 2026",
  secciones: [
    { id: "responsable", titulo: "Quién trata tus datos", parrafos: [
      "Serrano Inmobiliaria, en Bucaramanga, es la responsable del tratamiento de los datos personales que nos compartes por el sitio, la plataforma y el chat con un asesor.",
    ] },
    { id: "datos", titulo: "Qué datos recogemos", parrafos: [
      "Datos de contacto (nombre, correo y celular), datos de tus solicitudes de visita, oferta, crédito o seguro, y los documentos que subas a la plataforma.",
    ] },
    { id: "finalidades", titulo: "Para qué los usamos", parrafos: [
      "Para contactarte y responder tus consultas, gestionar visitas, ofertas, solicitudes de crédito y seguros, y mejorar el servicio.",
      "Solo los compartimos con las entidades que participan en lo que solicitas.",
    ] },
    { id: "derechos", titulo: "Tus derechos", parrafos: [
      "Puedes conocer, actualizar, rectificar y pedir la supresión de tus datos, y revocar esta autorización en cualquier momento escribiéndonos por los canales de contacto del sitio.",
    ] },
    { id: "conservacion", titulo: "Cuánto tiempo los conservamos", parrafos: [
      "Conservamos tus datos mientras tengas una relación con Serrano o mientras la ley lo exija.",
    ] },
  ],
}

export const terminos: Documento = {
  slug: "terminos-de-uso",
  titulo: "Términos de uso de la plataforma",
  corto: "Términos de uso",
  intro:
    "Las reglas para usar el sitio y la plataforma de Serrano Inmobiliaria como comprador, vendedor o visitante.",
  actualizado: "Noviembre de 2026",
  secciones: [
    { id: "aceptacion", titulo: "Aceptación de los términos", parrafos: [
      "Al crear una cuenta o usar la plataforma aceptas estos términos y la política de tratamiento de datos.",
    ] },
    { id: "cuenta", titulo: "Tu cuenta", parrafos: [
      "Debes dar información veraz y mantener tus datos de acceso en reserva. Eres responsable de lo que se haga desde tu cuenta.",
    ] },
    { id: "servicios", titulo: "Qué puedes hacer", parrafos: [
      "Consultar inmuebles y proyectos, agendar visitas, hacer ofertas, solicitar crédito y seguros, y publicar tu inmueble con acompañamiento de un asesor.",
    ] },
    { id: "ofertas-pagos", titulo: "Ofertas y pagos", parrafos: [
      "Una oferta no es un compromiso de compra hasta que las partes lo formalicen. Las condiciones de devolución de cada pago se informan antes de pagar.",
    ] },
    { id: "responsabilidad", titulo: "Responsabilidad", parrafos: [
      "Trabajamos para que la información sea precisa, pero puede cambiar sin aviso. Serrano no responde por decisiones tomadas sin validar con un asesor.",
    ] },
    { id: "cambios", titulo: "Cambios a estos términos", parrafos: [
      "Podemos actualizarlos; publicaremos la nueva versión aquí con su fecha.",
    ] },
  ],
}

export const documentos = [politica, terminos]
