"use client"

import { useSyncExternalStore } from "react"

import { useMarcas } from "@/lib/avance"

/* Solicitudes de crédito de demostración (las mismas de las láminas de Claude Design).
   Las nuevas se guardan solo en este navegador; se reemplazan por la API real cuando exista el servidor. */

export type EstadoCredito =
  | "borrador"
  | "estudio"
  | "cambios"
  | "aprobada"
  | "desembolsada"
  | "no_aprobada"
  | "cerrada"

/** Algo que la entidad o el asesor pide corregir antes de seguir con el estudio. */
export type CambioPedido = { id: string; titulo: string; nota: string }

export type SolicitudCredito = {
  id: string
  titulo: string
  detalle: string
  monto: number
  plazo: number
  estado: EstadoCredito
  /** Etapas ya hechas: 1 enviada, 2 en estudio, 3 respuesta, 4 documentos. */
  etapa: 1 | 2 | 3 | 4
  enviada: string
  /** Solo cuando el estado es "no_aprobada": la respuesta de la entidad. */
  respuesta?: {
    fecha: string
    motivo: string
    cuota: number
    capacidad: number
    puedes: number
  }
  /** Solo cuando el estado es "cerrada": por qué se cerró (la persona desistió). */
  cierre?: { fecha: string; motivo: string }
  /** Solo cuando el estado es "cambios": lo que hay que corregir. */
  cambios?: CambioPedido[]
  /** Solo cuando está aprobada: lo que ofrece la entidad y hasta cuándo vale. */
  condiciones?: { monto: number; tasa: string; plazo: number; vigencia: string }
  /** Solo las que se hacen en esta sesión. */
  nueva?: boolean
}

export const solicitudesBase: SolicitudCredito[] = [
  {
    id: "CR-20261112-0042",
    titulo: "Crédito de vivienda · vivienda usada",
    detalle: "Casa en Cabecera del Llano · enviada el 12 de noviembre",
    monto: 280_000_000,
    plazo: 25,
    estado: "estudio",
    etapa: 2,
    enviada: "12 de noviembre",
  },
  {
    id: "CR-20261030-0027",
    titulo: "Crédito de vivienda · vivienda nueva",
    detalle: "Torres del Parque · enviada el 30 de octubre",
    monto: 320_000_000,
    plazo: 20,
    estado: "cambios",
    etapa: 2,
    enviada: "30 de octubre",
    cambios: [
      {
        id: "laboral",
        titulo: "Certificado laboral",
        nota: "El certificado tiene más de 30 días. Sube uno con fecha de este mes.",
      },
      {
        id: "ingresos",
        titulo: "Ingresos mensuales",
        nota: "El valor no coincide con tus extractos. Confírmalo o corrígelo.",
      },
    ],
  },
  {
    id: "CR-20261021-0031",
    titulo: "Crédito de vivienda · vivienda nueva",
    detalle: "Reserva de Piedecuesta · enviada el 21 de octubre",
    monto: 210_000_000,
    plazo: 20,
    estado: "aprobada",
    etapa: 4,
    enviada: "21 de octubre",
    condiciones: {
      monto: 210_000_000,
      tasa: "11,2 % E.A.",
      plazo: 20,
      vigencia: "15 de enero de 2027",
    },
  },
  {
    id: "CR-20260815-0009",
    titulo: "Crédito de vivienda · vivienda usada",
    detalle: "Apartamento en Cañaveral · enviada el 15 de agosto",
    monto: 300_000_000,
    plazo: 20,
    estado: "no_aprobada",
    etapa: 3,
    enviada: "15 de agosto",
    respuesta: {
      fecha: "28 de agosto",
      motivo: "Tus ingresos no alcanzan para la cuota de este monto",
      cuota: 3_150_000,
      capacidad: 2_000_000,
      puedes: 190_000_000,
    },
  },
  {
    id: "CR-20260914-0012",
    titulo: "Crédito de vivienda · vivienda usada",
    detalle: "Sin inmueble escogido · enviada el 14 de septiembre",
    monto: 150_000_000,
    plazo: 15,
    estado: "cerrada",
    etapa: 2,
    enviada: "14 de septiembre",
    cierre: {
      fecha: "20 de septiembre",
      motivo: "Ya conseguí el crédito con otra entidad",
    },
  },
]

export const estadoCredito: Record<
  EstadoCredito,
  { texto: string; variante: "info" | "success" | "secondary" | "destructive" }
> = {
  borrador: { texto: "Borrador", variante: "secondary" },
  estudio: { texto: "Revisión", variante: "info" },
  cambios: { texto: "Correcciones", variante: "destructive" },
  aprobada: { texto: "Aprobada", variante: "success" },
  desembolsada: { texto: "Desembolsado", variante: "success" },
  no_aprobada: { texto: "Rechazada", variante: "secondary" },
  cerrada: { texto: "Cerrada", variante: "secondary" },
}

export const etapasCredito = ["Enviada", "Revisión", "Respuesta", "Documentos"]

const KEY = "serrano:creditos"
let cache: { raw: string; lista: SolicitudCredito[] } = { raw: "", lista: [] }
const vacia: SolicitudCredito[] = []

function leer(): SolicitudCredito[] {
  try {
    const raw = localStorage.getItem(KEY) ?? ""
    if (raw !== cache.raw) {
      cache = { raw, lista: raw ? (JSON.parse(raw) as SolicitudCredito[]) : [] }
    }
    return cache.lista
  } catch {
    return vacia
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener("serrano:creditos", cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener("serrano:creditos", cb)
  }
}

/**
 * Demostración: siempre se ven las de ejemplo (más las que se envíen en este navegador). La vista vacía
 * de la primera vez se ve con `?vacia` en la dirección.
 */
export function useSolicitudes() {
  const nuevas = useSyncExternalStore(subscribe, leer, () => vacia)
  const cierres = useSyncExternalStore(subscribe, leerCierres, () => sinCierres)
  const borrador = useBorrador()
  const marcas = useMarcas()
  const base: SolicitudCredito[] = borrador
    ? [
        {
          id: "BORRADOR",
          titulo: "Crédito de vivienda · borrador",
          detalle: `Guardada en el paso ${borrador.paso + 1} de 5`,
          monto: borrador.d.monto,
          plazo: Number(borrador.d.plazo) || 20,
          estado: "borrador",
          etapa: 1,
          enviada: "hoy",
        },
        ...nuevas,
        ...solicitudesBase,
      ]
    : [...nuevas, ...solicitudesBase]
  return base.map((s) => {
    if (cierres[s.id])
      return { ...s, estado: "cerrada" as const, cierre: cierres[s.id] }
    if (s.estado === "aprobada" && marcas.includes(`cr:${s.id}:desembolsado`))
      return { ...s, estado: "desembolsada" as const }
    return s
  })
}

/* Borrador (flujo 10): la solicitud incompleta queda guardada y se le recuerda a la persona. */
export type BorradorCredito = { d: DatosCredito; paso: number }
const KEY_BORRADOR = "serrano:credito-borrador"
const sinBorrador = null as BorradorCredito | null
let cacheBorrador: { raw: string; b: BorradorCredito | null } = {
  raw: "",
  b: null,
}

function leerBorrador(): BorradorCredito | null {
  try {
    const raw = localStorage.getItem(KEY_BORRADOR) ?? ""
    if (raw !== cacheBorrador.raw) {
      cacheBorrador = {
        raw,
        b: raw ? (JSON.parse(raw) as BorradorCredito) : null,
      }
    }
    return cacheBorrador.b
  } catch {
    return sinBorrador
  }
}

export function useBorrador() {
  return useSyncExternalStore(subscribe, leerBorrador, () => sinBorrador)
}

export function guardarBorrador(b: BorradorCredito) {
  try {
    localStorage.setItem(KEY_BORRADOR, JSON.stringify(b))
  } catch {}
  window.dispatchEvent(new Event("serrano:creditos"))
}

export function borrarBorrador() {
  try {
    localStorage.removeItem(KEY_BORRADOR)
  } catch {}
  window.dispatchEvent(new Event("serrano:creditos"))
}

export function numeroSolicitud() {
  const d = new Date()
  const p = (n: number, l = 2) => String(n).padStart(l, "0")
  return `CR-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(
    Math.floor(Math.random() * 9000) + 1000,
    4
  )}`
}

export function guardarSolicitud(s: SolicitudCredito) {
  try {
    const actuales = leer()
    localStorage.setItem(KEY, JSON.stringify([s, ...actuales]))
  } catch {}
  window.dispatchEvent(new Event("serrano:creditos"))
}

/* Desistir (demostración): el cierre se guarda solo en este navegador. */
type Cierre = NonNullable<SolicitudCredito["cierre"]>
const KEY_CIERRES = "serrano:creditos-cierres"
let cacheCierres: { raw: string; mapa: Record<string, Cierre> } = {
  raw: "",
  mapa: {},
}
const sinCierres: Record<string, Cierre> = {}

function leerCierres(): Record<string, Cierre> {
  try {
    const raw = localStorage.getItem(KEY_CIERRES) ?? ""
    if (raw !== cacheCierres.raw) {
      cacheCierres = {
        raw,
        mapa: raw ? (JSON.parse(raw) as Record<string, Cierre>) : {},
      }
    }
    return cacheCierres.mapa
  } catch {
    return sinCierres
  }
}

/** La persona desiste: la solicitud queda cerrada con su motivo. */
export function desistirCredito(id: string, motivo: string) {
  try {
    localStorage.setItem(
      KEY_CIERRES,
      JSON.stringify({ ...leerCierres(), [id]: { fecha: "hoy", motivo } })
    )
  } catch {}
  window.dispatchEvent(new Event("serrano:creditos"))
}

export const motivosDesistirCredito = [
  "Ya conseguí el crédito con otra entidad",
  "Ya no voy a comprar",
  "Prefiero esperar",
  "Otro motivo",
]

/** Solicitudes que todavía se pueden desistir. */
export const esActivaCredito = (e: EstadoCredito) =>
  e === "estudio" || e === "cambios" || e === "aprobada"

/** Datos que pide el asistente (tipo laxo para no depender del componente). */
export type DatosCredito = {
  monto: number
  plazo: string
  [k: string]: unknown
}
