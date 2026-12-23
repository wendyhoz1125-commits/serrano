"use client"

import { useId, useState } from "react"

import Link from "@/components/site/link"

import { ConfirmDialog } from "@/components/platform/confirm-dialog"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { Motivo } from "@/components/platform/desistir-dialog"
import {
  BackLink,
  Banner,
  PageHead,
  Rows,
  Timeline,
} from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  guardarMarca,
  textoDesistimiento,
  useMarcas,
  type EstadoDesistimiento,
} from "@/lib/avance"
import { formatCOP } from "@/lib/format"

const demo =
  "w-fit cursor-pointer text-left text-sm text-muted-foreground underline"

type Rol = "comprador" | "vendedor"

/** Motivos según quién desiste. Con «incumple» el asesor define qué pasa con lo pagado. */
const MOTIVOS: Record<
  Rol,
  { propias: string[]; ajenas: string[]; incumple: string[] }
> = {
  comprador: {
    propias: [
      "Cambié de decisión",
      "Encontré otro inmueble",
      "No puedo pagar lo que sigue",
    ],
    ajenas: [
      "Me negaron el crédito",
      "Hay un problema legal con el inmueble",
      "El vendedor presentó un documento falso",
    ],
    incumple: [],
  },
  vendedor: {
    propias: [
      "Cambié de decisión",
      "Ya no necesito vender",
      "Cambió mi situación familiar o económica",
    ],
    ajenas: ["Al comprador le negaron el crédito"],
    incumple: [
      "El comprador no cumplió los plazos o los pagos",
      "El comprador presentó un documento falso",
    ],
  },
}

export type DatosDesistir = {
  /** Clave de las marcas de esta negociación. */
  clave: string
  nombre: string
  ubicacion: string
  monto: number
  apartado: boolean
  promesa: boolean
  rol: Rol
  volver: string
}

/** Desistir de la compra o de la venta de un usado: motivo, lo que se pierde o recupera, revisión del asesor y devolución. */
export function Desistimiento({ d }: { d: DatosDesistir }) {
  const marcas = useMarcas()
  const grupo = useId()
  const m = (k: string) => `${d.clave}:${k}`
  const guardada = marcas.find((x) => x.startsWith(m("des=")))
  const [motivo, setMotivo] = useState("")
  const [confirma, setConfirma] = useState(false)

  const uno = Math.round(d.monto * 0.01)
  const diez = Math.round(d.monto * 0.1)
  const compra = d.rol === "comprador"
  const { propias, ajenas, incumple } = MOTIVOS[d.rol]
  const ajena = (x: string) => ajenas.includes(x)

  /* Lo que pasa según el motivo elegido o guardado. */
  const calcula = (mot: string) => {
    if (!d.apartado)
      return {
        titulo: "Se cierra sin costo",
        texto:
          "Todavía no se pagó el apartado: no hay nada que devolver ni que cobrar.",
        revision: false,
        filas: [["Apartado (1 %)", "No se había pagado"]] as [string, string][],
      }
    if (ajena(mot))
      return {
        titulo: "Devolución total al comprador",
        texto:
          "Es una causa ajena a quien desiste. El asesor revisa los soportes y se devuelve todo lo pagado.",
        revision: true,
        filas: [
          ["Apartado (1 %)", `${formatCOP(uno)} · se devuelve`],
          ...(d.promesa
            ? ([["Pago del 10 %", `${formatCOP(diez)} · se devuelve`]] as [
                string,
                string,
              ][])
            : []),
        ] as [string, string][],
      }
    if (incumple.includes(mot))
      return {
        titulo: "El asesor revisa el incumplimiento",
        texto:
          "El asesor revisa los soportes y define qué pasa con lo que pagó el comprador. Por ahora no se devuelve nada.",
        revision: true,
        filas: [
          ["Apartado (1 %)", `${formatCOP(uno)} · en revisión`],
          ...(d.promesa
            ? ([["Pago del 10 %", `${formatCOP(diez)} · en revisión`]] as [
                string,
                string,
              ][])
            : []),
        ] as [string, string][],
      }
    if (d.promesa)
      return {
        titulo: "El caso pasa al asesor",
        texto:
          "Ya hay promesa firmada: lo que pasa con el 10 % lo define el asesor con el área legal. Por ahora no se cobra ni se devuelve nada.",
        revision: true,
        filas: [
          ["Apartado (1 %)", formatCOP(uno)],
          ["Pago del 10 %", `${formatCOP(diez)} · en revisión`],
        ] as [string, string][],
      }
    return compra
      ? {
          titulo: "Pierdes el apartado",
          texto:
            "Desistes por decisión propia antes de firmar la promesa: el 1 % que pagaste no se devuelve.",
          revision: true,
          filas: [["Apartado (1 %)", `${formatCOP(uno)} · lo pierdes`]] as [
            string,
            string,
          ][],
        }
      : {
          titulo: "Se devuelve el apartado completo al comprador",
          texto:
            "Desistes por decisión propia antes de firmar la promesa: el comprador recibe el 1 % completo.",
          revision: true,
          filas: [["Apartado (1 %)", `${formatCOP(uno)} · se devuelve`]] as [
            string,
            string,
          ][],
        }
  }

  const solicitado = guardada?.slice(m("des=").length)
  const final = solicitado ? calcula(solicitado) : null
  const confirmada = marcas.includes(m("des-ok"))
  const legal = marcas.includes(m("des-legal"))
  const vencido = marcas.includes(m("des-venc"))

  const elegido = motivo ? calcula(motivo) : null

  return (
    <>
      <PageHead
        title={compra ? "Desistir de la compra" : "Desistir de la venta"}
        subtitle={`${d.nombre} · ${d.ubicacion}`}
        actions={
          <>
            {solicitado && (
              <Badge variant={confirmada ? "success" : "info"}>
                {confirmada
                  ? "Desistida"
                  : legal
                    ? "Con el área legal"
                    : "En revisión"}
              </Badge>
            )}
            <BackLink href={d.volver}>Volver</BackLink>
          </>
        }
      />

      {!solicitado && (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
          <Card className="min-w-0 gap-5 p-5 sm:p-6">
            <h2 className="text-2xl leading-tight">¿Por qué desistes?</h2>
            <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">
              <fieldset className="flex flex-col gap-2.5">
                <legend className="mb-2.5 font-semibold">
                  Decisión propia
                </legend>
                {propias.map((x) => (
                  <Opcion
                    key={x}
                    grupo={grupo}
                    x={x}
                    motivo={motivo}
                    set={setMotivo}
                  />
                ))}
              </fieldset>
              <fieldset className="flex flex-col gap-2.5">
                <legend className="mb-2.5 font-semibold">
                  Causa ajena a ti
                </legend>
                {[...ajenas, ...incumple].map((x) => (
                  <Opcion
                    key={x}
                    grupo={grupo}
                    x={x}
                    motivo={motivo}
                    set={setMotivo}
                  />
                ))}
              </fieldset>
            </div>
            {!motivo && (
              <p className="text-[14px] text-muted-foreground">
                {compra
                  ? "Elige un motivo para ver qué pierdes o recuperas."
                  : "Elige un motivo para ver qué pasa con el dinero del comprador."}
              </p>
            )}
            {elegido && (
              <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted p-4">
                <b>{elegido.titulo}</b>
                <p className="text-[14px]">{elegido.texto}</p>
                <Rows items={elegido.filas} />
                {!propias.includes(motivo) && d.apartado && (
                  <p className="text-[14px] text-muted-foreground">
                    Para causa ajena el asesor te pide los soportes (por
                    ejemplo, la carta del banco).
                  </p>
                )}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 max-sm:flex-col-reverse max-sm:items-stretch">
              <ContactAdvisorButton />
              <Button disabled={!motivo} onClick={() => setConfirma(true)}>
                Pedir el desistimiento
              </Button>
            </div>
          </Card>
          <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
            <Card className="gap-3 p-5">
              <h3 className="text-xl">Qué pasa después</h3>
              <Timeline
                items={[
                  {
                    state: "now",
                    title: "Pides desistir",
                    text: "Con tu motivo",
                  },
                  {
                    state: "todo",
                    title: "Revisa el asesor",
                    text: "Hasta 2 días hábiles",
                  },
                  {
                    state: "todo",
                    title: "Devuelve la fiduciaria",
                    text: "Según lo que corresponda",
                  },
                  {
                    state: "todo",
                    title: "Vuelve a la venta",
                    text: "Si el contrato sigue vigente",
                  },
                ]}
              />
            </Card>
          </aside>
        </div>
      )}

      {solicitado && final && (
        <>
          {!d.apartado ? (
            <Banner tone="ok" title="Desistida sin costo">
              {final.texto}
            </Banner>
          ) : confirmada ? (
            <Banner tone="ok" title="El asesor confirmó el desistimiento">
              La fiduciaria gira lo que corresponde.{" "}
              {vencido
                ? "El contrato del inmueble ya venció: queda oculto hasta renovar el contrato."
                : "El inmueble vuelve a la venta y avisamos a quien lo había pedido."}
            </Banner>
          ) : legal ? (
            <Banner tone="warn" title="Lo toma el área legal">
              Hubo desacuerdo con el asesor. El dinero sigue en la fiduciaria
              hasta que se resuelva.
            </Banner>
          ) : (
            <Banner tone="info" title="En revisión">
              El asesor revisa la causa, los soportes y cuánto se devuelve. Te
              responde en 2 días hábiles.
            </Banner>
          )}
          <Card className="gap-4">
            <h2 className="text-2xl leading-tight">{final.titulo}</h2>
            <Motivo titulo="Tu motivo">{solicitado}</Motivo>
            <Rows items={final.filas} />
            {d.apartado && !confirmada && !legal && (
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  className={demo}
                  onClick={() => guardarMarca(m("des-ok"))}
                >
                  Demostración: simular que el asesor confirmó
                </button>
                <button
                  type="button"
                  className={demo}
                  onClick={() => guardarMarca(m("des-legal"))}
                >
                  Demostración: simular desacuerdo con el asesor
                </button>
              </div>
            )}
            {confirmada && !vencido && (
              <button
                type="button"
                className={demo}
                onClick={() => guardarMarca(m("des-venc"))}
              >
                Demostración: simular que el contrato ya venció
              </button>
            )}
            <div className="flex flex-wrap gap-3 max-sm:flex-col">
              <Link href={d.volver} className={buttonVariants()}>
                Volver
              </Link>
              <ContactAdvisorButton />
            </div>
          </Card>
        </>
      )}

      <ConfirmDialog
        open={confirma}
        onOpenChange={setConfirma}
        titulo="¿Pedir el desistimiento?"
        texto={elegido?.texto ?? ""}
        filas={[
          ["Motivo", motivo],
          ...((elegido?.filas ?? []) as [string, string][]),
        ]}
        cancelar={compra ? "Seguir con la compra" : "Seguir con la venta"}
        confirmar="Sí, desistir"
        destructiva
        onConfirm={() => guardarMarca(m(`des=${motivo}`))}
      />
    </>
  )
}

function Opcion({
  grupo,
  x,
  motivo,
  set,
}: {
  grupo: string
  x: string
  motivo: string
  set: (v: string) => void
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm">
      <input
        type="radio"
        name={grupo}
        value={x}
        checked={motivo === x}
        onChange={() => set(x)}
        className="size-4 shrink-0 cursor-pointer accent-primary"
      />
      {x}
    </label>
  )
}

/** Enlace discreto para empezar el desistimiento desde la compra o la oferta aceptada. */
export function EnlaceDesistir({ href }: { href: string }) {
  return (
    <Link href={href} className={buttonVariants({ variant: "outline" })}>
      Desistir
    </Link>
  )
}

/** Aviso en la compra o la venta: hay un desistimiento pedido y nada avanza mientras tanto. */
export function AvisoDesistimiento({
  estado,
  href,
}: {
  estado: EstadoDesistimiento
  href: string
}) {
  return (
    <Banner
      tone={estado === "desistida" ? "info" : "warn"}
      title={textoDesistimiento[estado]}
      action={
        <Link href={href} className={buttonVariants()}>
          Ver el desistimiento
        </Link>
      }
    >
      {estado === "desistida"
        ? "El negocio se cerró: ya no hay pagos ni firmas pendientes."
        : "Mientras se resuelve, los pagos y las firmas quedan en pausa."}
    </Banner>
  )
}
