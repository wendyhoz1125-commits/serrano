"use client"

import { useSyncExternalStore } from "react"

import { useMarcas } from "@/lib/avance"

/* Solicitudes de seguro y pólizas de demostración (las mismas de las láminas de Claude Design).
   Las nuevas y los cambios de estado se guardan solo en este navegador; se reemplazan por la API real
   cuando exista el servidor. */

/** falta: espera algo de la persona · cotizacion: la asesora cotiza · lista: hay opciones para elegir ·
 *  activa: póliza vigente · cerrada: terminó sin póliza. */
export type EstadoSeguro =
  "falta" | "cotizacion" | "lista" | "activa" | "vencida" | "cerrada"

export type Poliza = {
  numero: string
  aseguradora: string
  vigencia: string
  pago: string
  proximo: string
}

export type SolicitudSeguro = {
  id: string
  /** Seguro de hogar, Vida deudor o Incendio y terremoto. */
  titulo: string
  /** Inmueble o crédito que cubre, en pocas palabras. */
  inmueble: string
  /** Valor comercial a asegurar. */
  valor: number
  proteccion: string
  estado: EstadoSeguro
  enviada: string
  /** Horario en que la persona prefiere que la llamen. */
  horario?: string
  /** Lo que falta (solo en estado "falta"). */
  falta?: { que: string; mensaje: string; pedido: string }
  /** Por qué se cerró (solo en estado "cerrada"). */
  cierre?: { fecha: string; motivo: string }
  /** Datos de la póliza (solo en estado "activa"). */
  poliza?: Poliza
  /** Solo las que se hacen en esta sesión. */
  nueva?: boolean
}

export const segurosBase: SolicitudSeguro[] = [
  {
    id: "SG-20261113-0026",
    titulo: "Seguro de hogar",
    inmueble: "Apartamento en Cañaveral",
    valor: 420_000_000,
    proteccion: "El inmueble y lo de dentro",
    estado: "falta",
    enviada: "13 de noviembre",
    horario: "En la tarde",
    falta: {
      que: "subir 2 fotos del inmueble",
      mensaje:
        "Hola, Camila. Para cotizar con las aseguradoras necesito una foto de la fachada del edificio y una de la cocina.",
      pedido: "14 de noviembre",
    },
  },
  {
    id: "SG-20261110-0021",
    titulo: "Seguro de hogar",
    inmueble: "Casa en Cabecera del Llano",
    valor: 350_000_000,
    proteccion: "El inmueble y lo de dentro",
    estado: "cotizacion",
    enviada: "10 de noviembre",
    horario: "Cualquier horario",
  },
  {
    id: "SG-20261018-0014",
    titulo: "Incendio y terremoto",
    inmueble: "Reserva de Piedecuesta",
    valor: 210_000_000,
    proteccion: "Solo el inmueble",
    estado: "lista",
    enviada: "18 de octubre",
    horario: "En la mañana",
  },
  {
    id: "SG-20260905-0011",
    titulo: "Seguro de hogar",
    inmueble: "Casa en Cabecera del Llano",
    valor: 350_000_000,
    proteccion: "El inmueble y lo de dentro",
    estado: "activa",
    enviada: "5 de septiembre",
    poliza: {
      numero: "HG-5582-1930",
      aseguradora: "Aseguradora A",
      vigencia: "20 nov. 2026 – 20 nov. 2027",
      pago: "$ 96.000 al mes",
      proximo: "20 de diciembre",
    },
  },
  {
    id: "SG-20260820-0009",
    titulo: "Vida deudor",
    inmueble: "Crédito de vivienda · Reserva de Piedecuesta",
    valor: 210_000_000,
    proteccion: "Saldo del crédito",
    estado: "activa",
    enviada: "20 de agosto",
    poliza: {
      numero: "VD-2207-4415",
      aseguradora: "Aseguradora B",
      vigencia: "2 sep. 2026 – 2 sep. 2027",
      pago: "$ 41.000 al mes",
      proximo: "2 de diciembre",
    },
  },
  {
    id: "SG-20260902-0007",
    titulo: "Vida deudor",
    inmueble: "Crédito de vivienda",
    valor: 150_000_000,
    proteccion: "Saldo del crédito",
    estado: "cerrada",
    enviada: "2 de septiembre",
    cierre: {
      fecha: "10 de septiembre",
      motivo: "Ya tenía una póliza con otra entidad",
    },
  },
]

export const estadoSeguro: Record<
  EstadoSeguro,
  { texto: string; variante: "info" | "success" | "secondary" | "warning" }
> = {
  falta: { texto: "Incompleta", variante: "warning" },
  cotizacion: { texto: "Cotizando", variante: "info" },
  lista: { texto: "Pendiente", variante: "warning" },
  activa: { texto: "Activa", variante: "success" },
  vencida: { texto: "Vencida", variante: "secondary" },
  cerrada: { texto: "Cerrada", variante: "secondary" },
}

/** Avance corto de la tarjeta: Enviada, Cotizando, Opciones, Contratada. */
export const etapasSeguro = ["Enviada", "Cotizando", "Opciones", "Contratada"]
export function etapaSeguro(e: EstadoSeguro): 1 | 2 | 3 | 4 {
  return e === "falta" || e === "cotizacion" ? 2 : e === "lista" ? 3 : 4
}
export const esActiva = (e: EstadoSeguro) =>
  e === "falta" || e === "cotizacion" || e === "lista"

/* ---------- Almacenamiento de demostración ---------- */

const KEY = "serrano:seguros"
const KEY_ESTADOS = "serrano:seguros-estados"
const KEY_CIERRES = "serrano:seguros-cierres"
const EVENTO = "serrano:seguros"
type Cierre = NonNullable<SolicitudSeguro["cierre"]>
type Guardado = {
  nuevas: SolicitudSeguro[]
  estados: Record<string, EstadoSeguro>
  cierres: Record<string, Cierre>
}
let cache: { raw: string; valor: Guardado } = {
  raw: "",
  valor: { nuevas: [], estados: {}, cierres: {} },
}
const vacio: Guardado = { nuevas: [], estados: {}, cierres: {} }

function leer(): Guardado {
  try {
    const raw = [KEY, KEY_ESTADOS, KEY_CIERRES]
      .map((k) => localStorage.getItem(k) ?? "")
      .join("|")
    if (raw !== cache.raw) {
      const n = localStorage.getItem(KEY)
      const e = localStorage.getItem(KEY_ESTADOS)
      const c = localStorage.getItem(KEY_CIERRES)
      cache = {
        raw,
        valor: {
          nuevas: n ? (JSON.parse(n) as SolicitudSeguro[]) : [],
          estados: e ? (JSON.parse(e) as Record<string, EstadoSeguro>) : {},
          cierres: c ? (JSON.parse(c) as Record<string, Cierre>) : {},
        },
      }
    }
    return cache.valor
  } catch {
    return vacio
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener(EVENTO, cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener(EVENTO, cb)
  }
}

function aplicar(lista: SolicitudSeguro[], g: Guardado, marcas: string[] = []) {
  return lista.map((s) => {
    if (g.cierres[s.id])
      return { ...s, estado: "cerrada" as const, cierre: g.cierres[s.id] }
    const est = g.estados[s.id] ?? s.estado
    if (est === "activa" && marcas.includes(`sg:${s.id}:vencida`))
      return { ...s, estado: "vencida" as const }
    return g.estados[s.id] ? { ...s, estado: g.estados[s.id] } : s
  })
}

/**
 * Demostración: siempre se ven las de ejemplo (más las que se envíen en este navegador), para recorrer
 * todo lo que abre una solicitud. La vista vacía de la primera vez se ve con `?vacia` en la dirección.
 */
export function useSolicitudesSeguro() {
  const g = useSyncExternalStore(subscribe, leer, () => vacio)
  const marcas = useMarcas()
  return aplicar([...g.nuevas, ...segurosBase], g, marcas)
}

/** Una solicitud por su número (incluye las de ejemplo aunque no se haya enviado ninguna). */
export function useSolicitudSeguro(id: string | null) {
  const g = useSyncExternalStore(subscribe, leer, () => vacio)
  const marcas = useMarcas()
  const s = [...g.nuevas, ...segurosBase].find((x) => x.id === id)
  return s ? aplicar([s], g, marcas)[0] : undefined
}

export function numeroSeguro() {
  const d = new Date()
  const p = (n: number, l = 2) => String(n).padStart(l, "0")
  return `SG-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(
    Math.floor(Math.random() * 9000) + 1000,
    4
  )}`
}

export function guardarSeguro(s: SolicitudSeguro) {
  try {
    localStorage.setItem(KEY, JSON.stringify([s, ...leer().nuevas]))
  } catch {}
  window.dispatchEvent(new Event(EVENTO))
}

/** Cambia el estado de una solicitud (demostración: subir lo que faltaba, elegir una opción). */
export function cambiarEstadoSeguro(id: string, estado: EstadoSeguro) {
  try {
    localStorage.setItem(
      KEY_ESTADOS,
      JSON.stringify({ ...leer().estados, [id]: estado })
    )
  } catch {}
  window.dispatchEvent(new Event(EVENTO))
}

/** La persona desiste: la solicitud queda cerrada con su motivo (demostración: solo en este navegador). */
export function desistirSeguro(id: string, motivo: string) {
  try {
    localStorage.setItem(
      KEY_CIERRES,
      JSON.stringify({ ...leer().cierres, [id]: { fecha: "hoy", motivo } })
    )
  } catch {}
  window.dispatchEvent(new Event(EVENTO))
}

export const motivosDesistirSeguro = [
  "Ya tengo un seguro con otra entidad",
  "Ya no lo necesito",
  "Prefiero esperar",
  "Otro motivo",
]
