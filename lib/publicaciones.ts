"use client"

import { useSyncExternalStore } from "react"

import type { SesionFotos } from "@/lib/fotos"
import type { Publicacion } from "@/lib/ofertas"
import { leerSesion } from "@/lib/session"

/* Cambios de cada publicación (firmar, ocultar, retirar, renovar, sesión de fotos) y su historial.
   Demostración: se guardan en este navegador; con el servidor se guardan en la cuenta. */
type Estado = Publicacion["estado"]
export type Cambio = { que: string; quien: string; cuando: number }
type Datos = {
  estados: Record<string, Estado>
  /** Días que le quedan al contrato de corretaje. */
  dias: Record<string, number>
  historial: Record<string, Cambio[]>
  /** Sesiones de fotos pedidas. */
  fotos: Record<string, SesionFotos>
  /** Firmadas con exclusividad: salen destacadas. */
  exclusivas: Record<string, boolean>
}

/** El contrato de corretaje dura 6 meses. */
export const DIAS_CONTRATO = 180
/** Se avisa 30, 15 y 5 días antes de que venza. */
export const AVISO_DIAS = 30

const KEY = "serrano:publicaciones"
const VACIO: Datos = {
  estados: {},
  dias: {},
  historial: {},
  fotos: {},
  exclusivas: {},
}
let cache: { raw: string | null; datos: Datos } = { raw: null, datos: VACIO }

function leer(): Datos {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw === cache.raw) return cache.datos
    cache = { raw, datos: raw ? { ...VACIO, ...JSON.parse(raw) } : VACIO }
    return cache.datos
  } catch {
    return VACIO
  }
}

function cambiar(fn: (d: Datos) => void) {
  const d: Datos = JSON.parse(JSON.stringify(leer()))
  fn(d)
  try {
    localStorage.setItem(KEY, JSON.stringify(d))
  } catch {}
  window.dispatchEvent(new Event("serrano:publicaciones"))
}

function anotar(d: Datos, id: string, que: string) {
  const quien = leerSesion().nombre || "Tú"
  ;(d.historial[id] ??= []).unshift({ que, quien, cuando: Date.now() })
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener("serrano:publicaciones", cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener("serrano:publicaciones", cb)
  }
}

export const usePubCambios = () =>
  useSyncExternalStore(subscribe, leer, () => VACIO)

/** La firma del contrato publica de inmediato. */
export function firmarPub(id: string, exclusiva: boolean) {
  cambiar((d) => {
    d.estados[id] = "Publicado"
    d.dias[id] = DIAS_CONTRATO
    d.exclusivas[id] = exclusiva
    anotar(
      d,
      id,
      `Firmó el contrato ${exclusiva ? "con" : "sin"} exclusividad y quedó publicado`
    )
  })
}

/** Mientras se valida, el dueño puede volver a editar. */
export function volverABorrador(id: string) {
  cambiar((d) => {
    d.estados[id] = "Borrador"
    anotar(d, id, "Volvió a borrador")
  })
}

export function pedirFotos(id: string, s: SesionFotos) {
  cambiar((d) => {
    anotar(
      d,
      id,
      d.fotos[id] ? "Cambió la sesión de fotos" : "Pidió una sesión de fotos"
    )
    d.fotos[id] = s
  })
}

export function cancelarFotos(id: string) {
  cambiar((d) => {
    delete d.fotos[id]
    anotar(d, id, "Canceló la sesión de fotos")
  })
}

export function ocultarPub(id: string) {
  cambiar((d) => {
    d.estados[id] = "Oculta"
    anotar(d, id, "Ocultó la publicación")
  })
}

export function mostrarPub(id: string) {
  cambiar((d) => {
    d.estados[id] = "Publicado"
    anotar(d, id, "Volvió a mostrar la publicación")
  })
}

/** Retirar termina el contrato; las visitas y ofertas abiertas se cierran solas. */
export function retirarPub(id: string, cerradas: number) {
  cambiar((d) => {
    d.estados[id] = "Retirada"
    anotar(
      d,
      id,
      cerradas
        ? `Retiró la publicación y cerró ${cerradas} ${cerradas === 1 ? "visita u oferta abierta" : "visitas y ofertas abiertas"}; avisamos a cada persona`
        : "Retiró la publicación"
    )
  })
}

export function renovarPub(id: string, vencida = false) {
  cambiar((d) => {
    d.dias[id] = DIAS_CONTRATO
    if (vencida || d.estados[id] === "Vencida") d.estados[id] = "Publicado"
    anotar(d, id, "Renovó el contrato por 6 meses con firma digital")
  })
}

export const fechaCambio = (t: number) =>
  new Date(t).toLocaleString("es-CO", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  })
