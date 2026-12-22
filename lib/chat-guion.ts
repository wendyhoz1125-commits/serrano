/* Guion del chat del sitio: preguntas, opciones y a dónde lleva cada una.
   Fuente: documento "Guion completo del chat · Serrano Inmobiliaria". Los códigos (C1, CR1…) son los del documento. */

export type Opcion = {
  texto: string
  /** Paso al que lleva. Las opciones que abren una página no lo necesitan: siguen en `cierre`. */
  va?: string
  /** Página que abre la opción. */
  href?: string
  /** La página pide sesión: sin ella, primero se entra y luego se llega. */
  privada?: boolean
}

export type Nodo = {
  texto: string
  opciones?: Opcion[]
  /** Si la respuesta es escrita, a qué paso lleva. */
  libre?: string
}

const tipos = (va: string): Opcion[] =>
  ["Casa", "Apartamento", "Lote", "Local"].map((texto) => ({ texto, va }))

const asesor: Opcion = { texto: "Hablar con un asesor", va: "asesor" }

export const guion: Record<string, Nodo> = {
  menu: {
    texto: "¿En qué podemos ayudarte?",
    opciones: [
      { texto: "Comprar un inmueble", va: "c1" },
      { texto: "Proyectos", va: "p1" },
      { texto: "Créditos", va: "cr1" },
      { texto: "Seguros", va: "s1" },
      { texto: "Vender mi inmueble", va: "v1" },
      { texto: "Agendar una visita", va: "a1" },
      { texto: "Mi cuenta", va: "m1" },
      asesor,
    ],
  },
  cierre: {
    texto: "¿Te ayudo con algo más?",
    opciones: [
      { texto: "Volver al menú", va: "menu" },
      asesor,
      { texto: "Finalizar", va: "despedida" },
    ],
  },
  asesor: {
    texto: "Claro. Cuéntame en una frase qué necesitas y se lo paso.",
    libre: "recibido",
  },
  recibido: {
    texto:
      "Recibimos tu consulta. El asesor asignado te responde en esta conversación en 1 a 2 días hábiles.",
  },
  queja: {
    texto: "Lamento lo ocurrido. Cuéntame qué pasó y un asesor lo revisa.",
    libre: "recibido",
  },
  despedida: {
    texto: "Gracias por escribirnos. Que tengas un buen día.",
    opciones: [{ texto: "Empezar de nuevo", va: "menu" }],
  },

  c1: { texto: "¿Qué tipo de inmueble buscas?", opciones: tipos("c2") },
  c2: { texto: "¿En qué zona o ciudad?", libre: "c3" },
  c3: {
    texto: "¿Cuál es tu presupuesto aproximado?",
    opciones: [
      "Menos de $ 250 millones",
      "$ 250 a 450 millones",
      "$ 450 a 700 millones",
      "Más de $ 700 millones",
    ].map((texto) => ({ texto, va: "c4" })),
  },
  c4: {
    texto:
      "Gracias. ¿Quieres ver los inmuebles usados o que un asesor te envíe opciones?",
    opciones: [
      { texto: "Ver inmuebles", href: "/ventas" },
      { texto: "Que me envíe opciones", va: "asesor" },
    ],
  },

  p1: {
    texto: "¿Buscas para vivir o para invertir?",
    opciones: [
      { texto: "Vivir", va: "p2" },
      { texto: "Invertir", va: "p2" },
    ],
  },
  p2: { texto: "¿En qué zona o ciudad?", libre: "p3" },
  p3: {
    texto:
      "En Proyectos ves los planos, precios y fechas de entrega de cada obra. ¿Qué quieres hacer?",
    opciones: [
      { texto: "Ver proyectos", href: "/proyectos" },
      { texto: "Agendar una visita", va: "a1" },
      asesor,
    ],
  },

  cr1: {
    texto: "¿Qué necesitas?",
    opciones: [
      { texto: "Cotizar una cuota", va: "cr2" },
      { texto: "Saber los requisitos", va: "cr3" },
      { texto: "Ver mi solicitud", va: "cr4" },
    ],
  },
  cr2: {
    texto:
      "Puedes elegir hipotecario, leasing o libre inversión y ver una cuota aproximada.",
    opciones: [{ texto: "Ir al cotizador", href: "/financiacion#cotizador" }],
  },
  cr3: {
    texto:
      "Dependen de la entidad. Para empezar: el valor del inmueble, cuánto quieres que te presten y tus ingresos. Tu asesor te envía la lista completa.",
    opciones: [
      {
        texto: "Solicitar crédito",
        href: "/plataforma/creditos/nueva",
        privada: true,
      },
      asesor,
    ],
  },
  cr4: {
    texto: "El estado lo ves en tu cuenta, en Créditos.",
    opciones: [
      {
        texto: "Ir a mis créditos",
        href: "/plataforma/creditos",
        privada: true,
      },
    ],
  },

  s1: {
    texto: "¿Qué quieres proteger?",
    opciones: [
      { texto: "Mi casa y mis cosas", va: "s2" },
      { texto: "Contra desastres", va: "s3" },
      { texto: "Mi crédito", va: "s4" },
    ],
  },
  s2: {
    texto:
      "El seguro de hogar te ayuda a reparar tu casa y a reponer lo que hay dentro.",
    opciones: [{ texto: "Continuar", va: "s5" }],
  },
  s3: {
    texto:
      "Te ayuda a reconstruir si un incendio o un desastre natural daña tu inmueble.",
    opciones: [{ texto: "Continuar", va: "s5" }],
  },
  s4: {
    texto:
      "El seguro vida deudor paga lo que debas del crédito y tu familia se queda sin esa deuda.",
    opciones: [{ texto: "Continuar", va: "s5" }],
  },
  s5: {
    texto: "¿Quieres ver cuánto te costaría?",
    opciones: [
      { texto: "Ir al cotizador", href: "/proteccion#cotizador" },
      asesor,
    ],
  },

  v1: { texto: "¿Qué inmueble quieres vender?", opciones: tipos("v2") },
  v2: { texto: "¿En qué ciudad está?", libre: "v3" },
  v3: {
    texto:
      "Puedes publicarlo desde tu cuenta con sus datos y fotos. ¿Cómo prefieres seguir?",
    opciones: [
      {
        texto: "Publicar mi inmueble",
        href: "/plataforma/publicar",
        privada: true,
      },
      { texto: "Quiero ayuda de un asesor", va: "asesor" },
    ],
  },

  a1: {
    texto: "¿Qué quieres visitar?",
    opciones: [
      { texto: "Un inmueble usado", va: "a2u" },
      { texto: "Un proyecto", va: "a2p" },
    ],
  },
  a2u: {
    texto: "En su ficha eliges el día y la hora. La visita dura 45 minutos.",
    opciones: [{ texto: "Ver inmuebles", href: "/ventas" }, asesor],
  },
  a2p: {
    texto: "En su ficha eliges el día y la hora. La visita dura 45 minutos.",
    opciones: [{ texto: "Ver proyectos", href: "/proyectos" }, asesor],
  },

  m1: {
    texto: "¿Qué duda tienes?",
    opciones: [
      { texto: "¿Necesito cuenta?", va: "m2" },
      { texto: "¿Cómo me registro?", va: "m3" },
      { texto: "Olvidé mi contraseña", va: "m4" },
      { texto: "¿Qué hacen con mis datos?", va: "m5" },
    ],
  },
  m2: {
    texto: "Para mirar no. Para agendar, negociar o guardar favoritos, sí.",
    opciones: [{ texto: "Crear cuenta", href: "/acceso" }],
  },
  m3: {
    texto: "Elige «Crear cuenta», como propietario o inmobiliaria.",
    opciones: [{ texto: "Crear cuenta", href: "/acceso" }],
  },
  m4: {
    texto:
      "En «Iniciar sesión» puedes pedir recuperarla. Si no te llega, un asesor te ayuda.",
    opciones: [{ texto: "Iniciar sesión", href: "/acceso?modo=login" }, asesor],
  },
  m5: {
    texto: "Puedes leerlo en la política de tratamiento de datos.",
    opciones: [{ texto: "Ver la política", href: "/politica-de-datos" }],
  },
}

export const NO_ENTIENDO =
  "No te entendí bien. ¿Me lo dices de otra forma o eliges una opción?"
export const PASO_A_ASESOR =
  "Mejor te comunico con un asesor y le paso el resumen de lo que hablamos."

/** Temas que la IA no resuelve: pagos, contratos, precios y asesoría legal pasan directo a una persona. */
export const TEMAS_DE_PERSONA =
  /pago|contrato|escritura|legal|abogad|precio|negoci|reembolso|devoluci/i
export const DATOS_SENSIBLES =
  "Por tu seguridad, no escribas claves ni datos bancarios en este chat."
export const SIGUES = "¿Sigues ahí? Puedo ayudarte con algo más."

/** Número de tarjeta o cuenta, o alguien escribiendo su clave. */
export const esSensible = (t: string) =>
  /\d(?:[ -]?\d){12,}/.test(t) ||
  /\b(mi )?(clave|contraseña|pin)\s*(es|:)/i.test(t)

export const esQueja = (t: string) =>
  /\b(queja|reclamo|reclamar|denuncia)\b/i.test(t)

const simple = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9 ]/g, "")
    .trim()

/** La opción que corresponde a lo que la persona escribió, si alguna. */
export function buscarOpcion(t: string, opciones: Opcion[]) {
  const s = simple(t)
  if (s.length < 3) return undefined
  return (
    opciones.find((o) => simple(o.texto) === s) ??
    opciones.find((o) => simple(o.texto).includes(s))
  )
}
