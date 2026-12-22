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

/** Quita las marcas que empiezan así: la compra vuelve a empezar. */
export function borrarMarcas(prefijo: string) {
  try {
    localStorage.setItem(
      KEY,
      read()
        .split(",")
        .filter((m) => m && !m.startsWith(prefijo))
        .join(",")
    )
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

/** El comprador firmó la promesa: se abre el pago del 10 %. */
export const marcaFirma = (ofertaId: string) => `${ofertaId}:promesa-firmada`

/* ---- Costos del cierre: los valida el asesor y los aceptan las dos partes ---- */

/** Marcas de la liquidación. Si se pide un ajuste empieza otra versión, que se valida de nuevo. */
export function estadoLiquidacion(id: string, marcas: string[]) {
  const ajuste = `${id}:liq-ajuste`
  const version = marcas.includes(ajuste) ? 2 : 1
  const m = (k: string) => `${id}:liq-${k}${version === 2 ? "-2" : ""}`
  const validada = marcas.includes(m("validada"))
  const comprador = marcas.includes(m("comprador"))
  const vendedor = marcas.includes(m("vendedor"))
  return {
    version,
    validada,
    comprador,
    vendedor,
    lista: validada && comprador && vendedor,
    marcas: {
      ajuste,
      validada: m("validada"),
      comprador: m("comprador"),
      vendedor: m("vendedor"),
    },
  }
}

/* ---- Desistimiento ---- */

export type EstadoDesistimiento = "revision" | "legal" | "desistida"

/** En qué va el desistimiento; null si nadie lo pidió. Sin apartado se cierra de una vez. */
export function estadoDesistimiento(
  clave: string,
  marcas: string[],
  apartado: boolean
): EstadoDesistimiento | null {
  if (!marcas.some((x) => x.startsWith(`${clave}:des=`))) return null
  if (!apartado || marcas.includes(`${clave}:des-ok`)) return "desistida"
  return marcas.includes(`${clave}:des-legal`) ? "legal" : "revision"
}

export const textoDesistimiento: Record<EstadoDesistimiento, string> = {
  revision: "Desistimiento en revisión",
  legal: "Desistimiento con el área legal",
  desistida: "Desistimiento confirmado",
}

/** Clave de las marcas de una venta que atiende el vendedor. */
export const claveVenta = (publicacionId: string, ofertaId: string) =>
  `v-${publicacionId}-${ofertaId}`

/* ---- Después de firmar las escrituras: registro, desembolso, giro y entrega ---- */

export type PasoCierre = "registro" | "desembolso" | "giro" | "entrega"

export function avanceCierre(id: string, credito: boolean, marcas: string[]) {
  const pasos: { paso: PasoCierre; marca: string; hecho: boolean }[] = (
    [
      ["registro", "registrada"],
      ...(credito ? [["desembolso", "desembolsado"]] : []),
      ["giro", "girado"],
      ["entrega", "entregado"],
    ] as [PasoCierre, string][]
  ).map(([paso, k]) => ({
    paso,
    marca: `${id}:${k}`,
    hecho: marcas.includes(`${id}:${k}`),
  }))
  return {
    pasos,
    devuelto: marcas.includes(`${id}:registro-devuelto`),
    /** El paso en curso; undefined si ya se entregó. */
    actual: pasos.find((p) => !p.hecho)?.paso,
  }
}

export const textoCierre: Record<PasoCierre, string> = {
  registro: "Escrituras firmadas · en registro",
  desembolso: "Registrada · falta el desembolso del crédito",
  giro: "Registrada · falta el giro al vendedor",
  entrega: "Dinero girado · falta la entrega",
}
