"use client"

import { useSyncExternalStore } from "react"

import { valores, type Cierre } from "@/lib/cierre"
import type { MiOferta, Oferta, Propuesta, Publicacion } from "@/lib/ofertas"
import { PLAZOS, venceEl } from "@/lib/plazos"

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

/** Guarda por cuánto vale la oferta que la persona acaba de enviar. */
export function guardarVigencia(ofertaId: string, vigencia: string) {
  borrarMarcas(`${ofertaId}:vale-`)
  guardarMarca(`${ofertaId}:vale-${vigencia}`)
}

/* ---- Negociación del comprador: cada precio propuesto queda guardado, en orden ---- */

const propuestas = (id: string, marcas: string[]): Propuesta[] =>
  marcas
    .filter((m) => m.startsWith(`${id}:neg-`))
    .map((m) => {
      const [, de, monto, escrituras] = m.split("=")
      return { de: de as Propuesta["de"], monto: Number(monto), escrituras }
    })

export const guardarPropuesta = (o: MiOferta, p: Propuesta) =>
  guardarMarca(
    `${o.id}:neg-${(o.negociacion?.length ?? 0) + 1}=${p.de}=${p.monto}=${p.escrituras}`
  )

/** Contraofertas que ha hecho cada parte; la primera del vendedor viene en la oferta. */
export const contrasDe = (o: MiOferta) => {
  const n = (de: Propuesta["de"]) =>
    (o.negociacion ?? []).filter((x) => x.de === de).length
  return { comprador: n("comprador"), vendedor: n("vendedor") + 1 }
}

/** La oferta con lo último que se propuso: ese es el precio que se puede aceptar. */
function conNegociacion(o: MiOferta, marcas: string[]): MiOferta {
  const negociacion = propuestas(o.id, marcas)
  const ultima = negociacion.at(-1)
  if (!ultima) return o
  const mia = negociacion.findLast((x) => x.de === "comprador") ?? o
  return {
    ...o,
    negociacion,
    estado: ultima.de === "comprador" ? "enviada" : "contraoferta",
    monto: mia.monto,
    escrituras: mia.escrituras,
    contra: { monto: ultima.monto, escrituras: ultima.escrituras, mensaje: "" },
    enviada: "Hoy, 8 de noviembre",
    vigencia: venceEl(PLAZOS.contraoferta),
    plazo: `Vence en ${PLAZOS.contraoferta}`,
  }
}

/** La oferta con los pagos marcados y la vigencia que eligió la persona. */
export function conAvance(original: MiOferta, marcas: string[]): MiOferta {
  const base = conNegociacion(original, marcas)
  const vale = marcas
    .find((m) => m.startsWith(`${base.id}:vale-`))
    ?.split(":vale-")[1]
  const hizo = (m: string) => marcas.includes(`${base.id}:${m}`)
  const o: MiOferta = hizo("retirada")
    ? { ...base, estado: "retirada" }
    : hizo("cerrada")
      ? { ...base, estado: "rechazada" }
      : hizo("espera")
        ? { ...base, estado: "espera" }
        : hizo("contra-aceptada") && base.contra
          ? {
              ...base,
              estado: "aceptada",
              monto: base.contra.monto,
              escrituras: base.contra.escrituras,
            }
          : vale && base.estado === "enviada"
            ? { ...base, vigencia: venceEl(vale), plazo: `Vence en ${vale}` }
            : base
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

/** El cierre con el precio y el plazo que se acordaron en este navegador. */
export function useCierre(c: Cierre): Cierre {
  const o = useOfertaConAvance(c.oferta)
  return {
    ...c,
    ...valores(o.contra?.monto ?? o.monto, o.pago, o.financia),
    escrituras: o.contra?.escrituras ?? o.escrituras,
  }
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

/* ---- Lo que el vendedor contesta a cada oferta ---- */

const PREFIJO_CONTRA = "contra="

/** Guarda la respuesta del vendedor; reemplaza la que hubiera. */
export function responderOferta(
  clave: string,
  respuesta: "aceptada" | "rechazada" | "contraoferta",
  monto = 0
) {
  borrarMarcas(`${clave}:`)
  guardarMarca(
    `${clave}:${respuesta === "contraoferta" ? PREFIJO_CONTRA + monto : respuesta}`
  )
}

/** Al ocultar o retirar la publicación, la oferta abierta se cierra sola. */
export const cerrarOferta = (clave: string) => guardarMarca(`${clave}:cerrada`)

/** La publicación con las respuestas guardadas. Al aceptar una oferta, las otras
    del mismo inmueble (o de la misma unidad) quedan en espera hasta el pago. */
export function conRespuestas(p: Publicacion, marcas: string[]): Publicacion {
  const proyecto = p.tipo === "proyecto"
  const ofertas = p.ofertas.map((o): Oferta => {
    const clave = `${claveVenta(p.id, o.id)}:`
    const hizo = (m: string) => marcas.includes(clave + m)
    if (hizo("cerrada"))
      return {
        ...o,
        estado: "cerrada",
        plazo: "Se cerró al sacar la publicación de la web",
      }
    if (hizo("aceptada"))
      return {
        ...o,
        estado: "aceptada",
        respuesta: "aceptada",
        etapa: 2,
        plazo: `Falta que pague ${proyecto ? "la separación" : "el apartado"}`,
      }
    if (hizo("rechazada"))
      return {
        ...o,
        estado: "rechazada",
        respuesta: "rechazada",
        plazo: "La rechazaste hoy",
      }
    const contra = marcas.find((m) => m.startsWith(clave + PREFIJO_CONTRA))
    if (contra)
      return {
        ...o,
        estado: "contraoferta",
        respuesta: "contraoferta",
        contraMonto: Number(contra.split("=")[1]),
        contras: {
          vendedor: (o.contras?.vendedor ?? 0) + 1,
          comprador: o.contras?.comprador ?? 0,
        },
        plazo: "Vence en 3 días",
      }
    return o
  })
  const aceptadas = ofertas.filter(
    (o) =>
      o.estado === "aceptada" &&
      (o.etapa ?? 2) === 2 &&
      !estadoDesistimiento(claveVenta(p.id, o.id), marcas, false)
  )
  return {
    ...p,
    ofertas: ofertas.map((o) => {
      if (o.estado !== "nueva" && o.estado !== "contraoferta") return o
      const a = aceptadas.find((x) => !proyecto || x.unidad === o.unidad)
      return a
        ? {
            ...o,
            estado: "espera",
            esperaA: a.comprador,
            plazo: `Aceptaste la de ${a.comprador}`,
          }
        : o
    }),
  }
}

/** Ofertas que esperan la respuesta del vendedor. */
export const porResponder = (p: Publicacion) =>
  p.ofertas.filter(
    (o) => !o.respuesta && (o.estado === "nueva" || o.estado === "contraoferta")
  )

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
