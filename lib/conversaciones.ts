"use client"

import { useSyncExternalStore } from "react"

/* Centro de conversaciones de la plataforma (demostración).
   Las conversaciones y mensajes se guardan solo en este navegador; se reemplazan por la API real
   cuando exista el servidor de mensajes. */

export type Rol = "asesor"

export type Contacto = {
  id: string
  nombre: string
  rol: Rol
  /** Contexto: de qué inmueble o trámite se habla. */
  detalle: string
}

export type Mensaje = { de: "yo" | "otro"; texto: string; hora: string }

export type Conversacion = {
  id: string
  contacto: Contacto
  mensajes: Mensaje[]
  noLeidos: number
  /** Solo en la línea principal: ya se remitió a la persona con su asesor encargado. */
  remitida?: boolean
  /** La persona la cerró (o se cerró sola a los 5 días sin mensajes). */
  cerrada?: { calificacion?: number; auto?: boolean }
  /** Se reasignó porque el asesor no respondió en 2 días hábiles. */
  reasignada?: boolean
}

/** Asesores de Serrano con los que se puede iniciar una conversación nueva. */
export const contactos: Contacto[] = [
  {
    id: "a-camila",
    nombre: "Camila Ortiz",
    rol: "asesor",
    detalle: "Tu asesora · Casa Terrazas de Ruitoque",
  },
  {
    id: "a-andres",
    nombre: "Andrés Duarte",
    rol: "asesor",
    detalle: "Publicación y sesiones de fotos",
  },
  {
    id: "a-mariana",
    nombre: "Mariana Pinto",
    rol: "asesor",
    detalle: "Créditos y seguros",
  },
  {
    id: "a-julian",
    nombre: "Julián Pardo",
    rol: "asesor",
    detalle: "Ofertas y negociación",
  },
]

/** Asesora encargada de la persona (la que atiende lo que llega por la línea principal). */
const encargado = contactos[0]

const KEY = "serrano:conversaciones"

function hora(min: number) {
  const d = new Date(Date.now() - min * 60_000)
  return d.toLocaleTimeString("es-CO", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
}

const porNombre = (id: string) => contactos.find((c) => c.id === id)!

/** Lo que se ve la primera vez que se abre el centro. */
function inicial(): Conversacion[] {
  return [
    {
      id: "a-camila",
      contacto: porNombre("a-camila"),
      noLeidos: 1,
      mensajes: [
        {
          de: "otro",
          texto:
            "Hola, soy Camila, tu asesora. Ya recibimos las fotos de tu casa.",
          hora: hora(180),
        },
        {
          de: "yo",
          texto: "Perfecto, gracias. ¿Cuándo queda publicada?",
          hora: hora(170),
        },
        {
          de: "otro",
          texto:
            "Mañana en la mañana. Te avisamos por aquí apenas esté en línea.",
          hora: hora(25),
        },
      ],
    },
    {
      id: "a-julian",
      contacto: porNombre("a-julian"),
      noLeidos: 2,
      mensajes: [
        {
          de: "otro",
          texto:
            "Hola, soy Julián. Recibiste una oferta por tu casa y te acompaño a revisarla.",
          hora: hora(95),
        },
        {
          de: "otro",
          texto:
            "¿Quieres que la veamos hoy o prefieres responderla más tarde?",
          hora: hora(94),
        },
      ],
    },
    {
      id: "a-mariana",
      contacto: porNombre("a-mariana"),
      noLeidos: 0,
      mensajes: [
        {
          de: "yo",
          texto: "Hola Mariana, ¿qué documentos necesito para el crédito?",
          hora: hora(1500),
        },
        {
          de: "otro",
          texto:
            "Cédula, certificado laboral y extractos de 3 meses. Los subes desde tu cuenta cuando tu viabilidad esté aprobada.",
          hora: hora(1490),
        },
      ],
    },
  ]
}

let cache: { raw: string; lista: Conversacion[] } = { raw: "\u0000", lista: [] }
const vacia: Conversacion[] = []

function leer(): Conversacion[] {
  try {
    const raw = localStorage.getItem(KEY) ?? ""
    if (raw !== cache.raw) {
      cache = {
        raw,
        lista: raw ? (JSON.parse(raw) as Conversacion[]) : inicial(),
      }
    }
    return cache.lista
  } catch {
    return vacia
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener("serrano:conversaciones", cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener("serrano:conversaciones", cb)
  }
}

function guardar(lista: Conversacion[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(lista))
  } catch {}
  window.dispatchEvent(new Event("serrano:conversaciones"))
}

export function useConversaciones() {
  return useSyncExternalStore(subscribe, leer, () => vacia)
}

export function totalNoLeidos(lista: Conversacion[]) {
  return lista.reduce((t, c) => t + c.noLeidos, 0)
}

export function marcarLeida(id: string) {
  const lista = leer()
  if (!lista.some((c) => c.id === id && c.noLeidos > 0)) return
  guardar(lista.map((c) => (c.id === id ? { ...c, noLeidos: 0 } : c)))
}

const respuestas = [
  "Gracias por escribir. Lo reviso y te respondo por aquí.",
  "Entendido. Te confirmo en un momento.",
]

/** Envía un mensaje y, como es una demostración, la otra persona responde poco después. */
export function enviarMensaje(
  id: string,
  texto: string,
  alResponder?: (c: Conversacion) => void
) {
  const nuevo: Mensaje = { de: "yo", texto, hora: hora(0) }
  guardar(
    leer().map((c) =>
      c.id === id ? { ...c, mensajes: [...c.mensajes, nuevo] } : c
    )
  )
  const conv = leer().find((c) => c.id === id)
  if (!conv) return
  const principal = conv.contacto.id.startsWith("a-consulta")
  const remitir = principal && !conv.remitida
  const respuesta = remitir
    ? `Gracias. Ya tengo tu consulta y te remito con ${encargado.nombre}, tu asesora encargada. Ella te escribe en su propia conversación.`
    : respuestas[conv.mensajes.length % respuestas.length]
  setTimeout(() => {
    const lista = leer()
    const actual = lista.find((c) => c.id === id)
    if (!actual) return
    const hecho: Conversacion = {
      ...actual,
      mensajes: [
        ...actual.mensajes,
        { de: "otro", texto: respuesta, hora: hora(0) },
      ],
      noLeidos: actual.noLeidos + 1,
      remitida: actual.remitida || remitir,
    }
    guardar(lista.map((c) => (c.id === id ? hecho : c)))
    alResponder?.(hecho)
    if (remitir) setTimeout(() => escribeEncargado(texto), 1800)
  }, 1800)
}

/** Cierra la conversación; la calificación es opcional. */
export function cerrarConversacion(
  id: string,
  calificacion?: number,
  auto = false
) {
  guardar(
    leer().map((c) =>
      c.id === id ? { ...c, cerrada: { calificacion, auto } } : c
    )
  )
}

/** La persona la reabre: vuelve a quedar abierta con el mismo asesor. */
export function reabrirConversacion(id: string) {
  guardar(
    leer().map((c) => {
      if (c.id !== id) return c
      const { cerrada, ...resto } = c
      void cerrada
      return resto
    })
  )
}

/** Demostración: el asesor no respondió en 2 días hábiles, la consulta pasa a otro y se avisa al administrador. */
export function reasignarConversacion(id: string) {
  guardar(
    leer().map((c) => {
      if (c.id !== id) return c
      const nuevo =
        contactos.find((x) => x.id !== c.contacto.id && x.id !== "a-camila") ??
        contactos[1]
      const aviso: Mensaje = {
        de: "otro",
        texto: `Tu asesor no respondió en 2 días hábiles. Reasignamos tu consulta a ${nuevo.nombre} y avisamos al administrador.`,
        hora: hora(0),
      }
      return {
        ...c,
        contacto: { ...nuevo, detalle: c.contacto.detalle },
        reasignada: true,
        mensajes: [...c.mensajes, aviso],
        noLeidos: c.noLeidos + 1,
      }
    })
  )
}

/** El asesor encargado abre su conversación con quien consultó por la línea principal. */
function escribeEncargado(consulta: string) {
  const lista = leer()
  const aviso: Mensaje = {
    de: "otro",
    texto: `Hola, soy ${encargado.nombre}. Me asignaron tu consulta: «${consulta.length > 80 ? consulta.slice(0, 80) + "…" : consulta}». Cuéntame más y lo resolvemos.`,
    hora: hora(0),
  }
  const existe = lista.find((c) => c.id === encargado.id)
  guardar(
    existe
      ? lista.map((c) =>
          c.id === encargado.id
            ? {
                ...c,
                mensajes: [...c.mensajes, aviso],
                noLeidos: c.noLeidos + 1,
              }
            : c
        )
      : [
          {
            id: encargado.id,
            contacto: encargado,
            mensajes: [aviso],
            noLeidos: 1,
          },
          ...lista,
        ]
  )
}

/** Pide al centro de conversaciones que se abra con una conversación nueva (lo usan los botones «Contactar con un asesor»). */
export function abrirChat(detalle = "Consulta nueva") {
  window.dispatchEvent(
    new CustomEvent("serrano:chat-abrir", { detail: { detalle } })
  )
}

/**
 * Crea una conversación nueva por la línea principal de Serrano y devuelve su id.
 * La persona no escoge asesor: la línea principal recibe la consulta y la remite al asesor encargado.
 */
export function crearConsultaNueva(detalle: string) {
  const contacto: Contacto = {
    id: `a-consulta-${Date.now()}`,
    nombre: "Atención Serrano",
    rol: "asesor",
    detalle,
  }
  guardar([
    {
      id: contacto.id,
      contacto,
      noLeidos: 0,
      mensajes: [
        {
          de: "otro",
          texto:
            "Hola, soy de Atención de Serrano. Cuéntame en qué podemos ayudarte y te comunico con el asesor encargado de tu caso.",
          hora: hora(0),
        },
      ],
    },
    ...leer(),
  ])
  return contacto.id
}
