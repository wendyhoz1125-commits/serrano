"use client"

import { useSyncExternalStore } from "react"

/* Solicitudes de crédito de demostración (las mismas de las láminas de Claude Design).
   Las nuevas se guardan solo en este navegador; se reemplazan por la API real cuando exista el servidor. */

export type EstadoCredito = "estudio" | "cambios" | "aprobada" | "no_aprobada" | "cerrada"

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
  respuesta?: { fecha: string; motivo: string; cuota: number; capacidad: number; puedes: number }
  /** Solo cuando el estado es "cerrada": por qué se cerró (la persona desistió). */
  cierre?: { fecha: string; motivo: string }
  /** Solo cuando el estado es "cambios": lo que hay que corregir. */
  cambios?: CambioPedido[]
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
    cierre: { fecha: "20 de septiembre", motivo: "Ya conseguí el crédito con otra entidad" },
  },
]

export const estadoCredito: Record<
  EstadoCredito,
  { texto: string; variante: "info" | "success" | "secondary" | "destructive" }
> = {
  estudio: { texto: "En estudio", variante: "info" },
  cambios: { texto: "Requiere cambios", variante: "destructive" },
  aprobada: { texto: "Viabilidad aprobada", variante: "success" },
  no_aprobada: { texto: "No aprobada", variante: "secondary" },
  cerrada: { texto: "Cerrada", variante: "secondary" },
}

export const etapasCredito = ["Enviada", "En estudio", "Respuesta", "Documentos"]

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
  return [...nuevas, ...solicitudesBase].map((s) =>
    cierres[s.id] ? { ...s, estado: "cerrada" as const, cierre: cierres[s.id] } : s
  )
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
let cacheCierres: { raw: string; mapa: Record<string, Cierre> } = { raw: "", mapa: {} }
const sinCierres: Record<string, Cierre> = {}

function leerCierres(): Record<string, Cierre> {
  try {
    const raw = localStorage.getItem(KEY_CIERRES) ?? ""
    if (raw !== cacheCierres.raw) {
      cacheCierres = { raw, mapa: raw ? (JSON.parse(raw) as Record<string, Cierre>) : {} }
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
