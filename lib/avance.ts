"use client"

import { useSyncExternalStore } from "react"

import type { MiOferta } from "@/lib/ofertas"

/* Avance de las compras en la demostración (pagos y firmas): solo se guarda en
   este navegador. Se reemplaza por el estado del servidor cuando exista. */
const KEY = "serrano:avance"

function read() {
  try {
    return localStorage.getItem(KEY) ?? ""
  } catch {
    return ""
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener(KEY, cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener(KEY, cb)
  }
}

export function guardarMarca(marca: string) {
  try {
    const marcas = new Set(read().split(",").filter(Boolean))
    marcas.add(marca)
    localStorage.setItem(KEY, [...marcas].join(","))
  } catch {}
  window.dispatchEvent(new Event(KEY))
}

export function useMarcas() {
  return useSyncExternalStore(subscribe, read, () => "").split(",")
}

/** Pasos del comprador, en orden: cada uno da por hechos los anteriores. */
export type Paso = "apartado" | "promesa" | "saldo" | "escrituras"

export const marcaPago = (ofertaId: string, paso: Paso) => `${ofertaId}:${paso}`

/** La oferta con los pagos marcados. */
export function conAvance(o: MiOferta, marcas: string[]): MiOferta {
  const escriturado =
    o.escriturado || marcas.includes(marcaPago(o.id, "escrituras"))
  const saldoPagado =
    o.saldoPagado || escriturado || marcas.includes(marcaPago(o.id, "saldo"))
  const promesaPagada =
    o.promesaPagada ||
    saldoPagado ||
    marcas.includes(marcaPago(o.id, "promesa"))
  const apartadoPagado =
    o.apartadoPagado ||
    promesaPagada ||
    marcas.includes(marcaPago(o.id, "apartado"))
  if (!apartadoPagado) return o
  return {
    ...o,
    estado: "aceptada",
    apartadoPagado,
    promesaPagada,
    saldoPagado,
    escriturado,
  }
}

/** La oferta con los pagos que se hayan hecho en este navegador. */
export function useOfertaConAvance(o: MiOferta) {
  return conAvance(o, useMarcas())
}
