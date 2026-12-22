"use client"

/* Compra de una unidad de proyecto (flujo 8): oferta o precio publicado → separación → contrato → cuotas → entrega.
   No lleva 1 %, 10 % ni promesa. Demostración: se guarda en este navegador. */
import { useMemo, useSyncExternalStore } from "react"

import type { EstadoTarjeta } from "@/components/platform/parts"
import type { PlanPagos } from "@/lib/data"
import { textoEtapa } from "@/lib/etapas"
import { type FormaPago, type Ofertable, type Unidad } from "@/lib/ofertas"

/** Reparto del precio según el plan que configuró el proyecto. */
export function montos(
  precio: number,
  plan: PlanPagos,
  cuotaInicial = plan.cuotaInicial
) {
  const inicial = Math.round(precio * cuotaInicial)
  const separacion = Math.min(plan.separacion, inicial)
  return {
    separacion,
    inicial,
    cuota: Math.round((inicial - separacion) / plan.cuotas),
    entrega: precio - inicial,
  }
}

/** Cuota inicial que puede elegir el comprador: desde la mínima del proyecto. */
export const opcionesInicial = (plan: PlanPagos) =>
  [plan.cuotaInicial, 0.4, 0.5].filter(
    (x, i) => i === 0 || x > plan.cuotaInicial
  )

export const pct = (n: number) => `${Math.round(n * 100)} %`

export type EstadoCompra =
  "enviada" | "contraoferta" | "acordada" | "rechazada" | "vencida" | "retirada"

export type Compra = {
  proyecto: string
  unidad: Unidad
  /** Precio ofrecido o, si ya hay acuerdo, el acordado. */
  monto: number
  cuotaInicial: number
  /** Cómo paga el saldo al recibir. */
  pago: FormaPago
  estado: EstadoCompra
  vigencia: string
  /** Contraoferta de la constructora. */
  contra?: number
  contras: { comprador: number; vendedor: number }
  /** Solo ejemplos: pasos que ya vienen hechos. */
  hechas?: string[]
}

const CLAVE = "serrano:compras-proyecto"

/** "1-803": la unidad en la dirección de la página (`?unidad=`). */
export const claveUnidad = (u: Unidad) => `${u.torre}-${u.apto}`

/** Una persona puede tener varias compras en un proyecto: una por unidad. */
export const idCompra = (c: Pick<Compra, "proyecto" | "unidad">) =>
  `${c.proyecto}~${claveUnidad(c.unidad)}`

export const rutaCompra = (c: Pick<Compra, "proyecto" | "unidad">) =>
  `/plataforma/compra-proyecto/${c.proyecto}?unidad=${claveUnidad(c.unidad)}`

/** Compras de ejemplo: una por responder y otra pagando cuotas. */
const ejemplos: Compra[] = [
  {
    proyecto: "mirador-del-sol",
    unidad: {
      torre: 1,
      piso: 5,
      apto: "502",
      tipologia: "Tipo A",
      precio: 265_000_000,
    },
    monto: 252_000_000,
    cuotaInicial: 0.3,
    pago: "credito",
    estado: "contraoferta",
    vigencia: "5 días",
    contra: 260_000_000,
    contras: { comprador: 0, vendedor: 1 },
  },
  {
    proyecto: "vista-real",
    unidad: {
      torre: 1,
      piso: 8,
      apto: "803",
      tipologia: "Tipo B",
      precio: 453_000_000,
    },
    monto: 445_000_000,
    cuotaInicial: 0.3,
    pago: "credito",
    estado: "acordada",
    vigencia: "5 días",
    contras: { comprador: 0, vendedor: 0 },
    hechas: ["sep", "contrato", "cuota-1", "cuota-2", "cuota-3", "cuota-4"],
  },
]

const porId = (l: Compra[]): Record<string, Compra> =>
  Object.fromEntries(l.map((c) => [idCompra(c), c]))

const leer = () => {
  try {
    return localStorage.getItem(CLAVE) ?? "{}"
  } catch {
    return "{}"
  }
}
const parse = (s: string) => {
  try {
    return porId(Object.values(JSON.parse(s) as Record<string, Compra>))
  } catch {
    return {}
  }
}
function suscribir(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener(CLAVE, cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener(CLAVE, cb)
  }
}

/** Todas las compras, por `idCompra`. */
export function useCompras(): Record<string, Compra> {
  const s = useSyncExternalStore(suscribir, leer, () => "{}")
  return useMemo(() => ({ ...porId(ejemplos), ...parse(s) }), [s])
}

export function guardarCompra(c: Compra) {
  try {
    localStorage.setItem(
      CLAVE,
      JSON.stringify({ ...parse(leer()), [idCompra(c)]: c })
    )
  } catch {}
  window.dispatchEvent(new Event(CLAVE))
}

/** Prefijo de los pasos de esta compra en `lib/avance.ts`. */
export const marcaCompra = (id: string, paso = "") => `pr:${id}:${paso}`

/** En qué va la compra, según el acuerdo y los pasos hechos. */
export function avanceCompra(c: Compra, plan: PlanPagos, marcas: string[]) {
  const tiene = (k: string) =>
    marcas.includes(marcaCompra(idCompra(c), k)) || !!c.hechas?.includes(k)
  const acordada = c.estado === "acordada"
  const separacionVencida = acordada && tiene("sep-vence")
  const separada = acordada && tiene("sep") && !separacionVencida
  const ocupada = acordada && !separada && tiene("ocupada")
  const contratoVencido = separada && tiene("contrato-vence")
  const firmado = separada && tiene("contrato") && !contratoVencido
  const pagadas = Array.from({ length: plan.cuotas }, (_, k) => k + 1).filter(
    (k) => tiene(`cuota-${k}`)
  ).length
  const cuotasListas = pagadas >= plan.cuotas
  const costos = firmado && tiene("costos")
  const entregada = costos && tiene("entregada")
  const mora =
    firmado && !cuotasListas
      ? ([30, 15, 5].find((d) => tiene(`mora${d}-${pagadas}`)) ?? 0)
      : 0
  const cerrada =
    ["rechazada", "vencida", "retirada"].includes(c.estado) ||
    separacionVencida ||
    contratoVencido ||
    ocupada

  const etapa = !acordada
    ? c.estado === "contraoferta"
      ? 1
      : 0
    : entregada
      ? 5
      : firmado
        ? 4
        : separada
          ? 3
          : 2

  const insignia: EstadoTarjeta = !acordada
    ? (c.estado as Exclude<EstadoCompra, "acordada">)
    : cerrada
      ? "vencida"
      : entregada
        ? "entregada"
        : mora
          ? "mora"
          : separada
            ? "separada"
            : "aceptada"

  const linea =
    c.estado === "rechazada"
      ? "La constructora no aceptó tu oferta"
      : c.estado === "vencida"
        ? "La oferta venció sin respuesta"
        : c.estado === "retirada"
          ? "Retiraste tu oferta"
          : ocupada
            ? "Otra persona separó la unidad"
            : separacionVencida
              ? "Venció el plazo de la separación"
              : contratoVencido
                ? "Venció el plazo del contrato"
                : entregada
                  ? "Compra terminada"
                  : costos
                    ? "Costos validados · falta la entrega"
                    : firmado
                      ? `${pagadas} de ${plan.cuotas} cuotas pagadas${mora ? ` · ${mora} días en mora` : ""}`
                      : textoEtapa(etapa, true)

  return {
    tiene,
    ocupada,
    separacionVencida,
    separada,
    contratoVencido,
    firmado,
    pagadas,
    cuotasListas,
    costos,
    entregada,
    mora,
    cerrada,
    etapa,
    insignia,
    linea,
    /** Le toca al comprador. */
    continuar: !cerrada && etapa >= 1 && !costos && !(firmado && cuotasListas),
  }
}

/** Unidades del proyecto que ya separó alguien (ejemplo fijo). */
export const estaSeparada = (u: Unidad) =>
  (u.torre * 31 + u.piso * 7 + Number(u.apto)) % 6 === 0

export const disponibles = (o: Ofertable) =>
  (o.unidades ?? []).filter((u) => !estaSeparada(u))
