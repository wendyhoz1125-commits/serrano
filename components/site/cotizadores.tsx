"use client"

import Link from "@/components/site/link"
import { useState } from "react"
import { House, ShieldCheck, Users, type LucideIcon } from "lucide-react"

import { Container, darkGradient, Eyebrow } from "@/components/site/blocks"
import { buttonVariants } from "@/components/ui/button"
import { formatCOP } from "@/lib/format"
import { cn } from "@/lib/utils"

/* Cotizadores de Seguros y Créditos: pocas preguntas y un valor aproximado. Los valores son de ejemplo. */

export function Cotizador({
  titulo,
  texto,
  children,
  resultado,
  alinearArriba,
}: {
  titulo: string
  texto: string
  children: React.ReactNode
  resultado: React.ReactNode
  /** El resultado empieza a la altura del primer control (formularios largos). */
  alinearArriba?: boolean
}) {
  return (
    <Container className="mt-20">
      <section
        id="cotizador"
        aria-label={titulo}
        className={cn(
          "rounded-2xl p-5 text-white sm:p-8 md:p-10",
          darkGradient
        )}
      >
        <div className="on-dark mb-6 flex flex-col gap-1.5">
          <Eyebrow className="text-[#e3e6e9]">Cotizador</Eyebrow>
          <h2 className="text-[clamp(24px,2.6vw,28px)] text-white">{titulo}</h2>
          <p className="text-[#d5d9dd]">{texto}</p>
        </div>
        <div
          className={cn(
            "grid gap-x-7 gap-y-6 lg:grid-cols-[minmax(0,1fr)_320px]",
            alinearArriba ? "items-start" : "items-center"
          )}
        >
          <div className="on-dark flex min-w-0 flex-col gap-5">{children}</div>
          <div
            aria-live="polite"
            className="flex flex-col gap-3 rounded-xl bg-white p-5 text-[#1a1c1e]"
          >
            {resultado}
          </div>
        </div>
      </section>
    </Container>
  )
}

export function Pregunta({
  n,
  titulo,
  children,
  className,
}: {
  n?: number
  titulo: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="mb-2.5 flex items-center gap-2 font-semibold text-white">
        {n !== undefined && (
          <span
            aria-hidden
            className="flex size-[22px] flex-none items-center justify-center rounded-full border border-white/50 text-xs"
          >
            {n}
          </span>
        )}
        {titulo}
      </legend>
      {children}
    </fieldset>
  )
}

export function Opciones<T extends string>({
  name,
  valor,
  opciones,
  onChange,
  className,
}: {
  name: string
  valor: T
  opciones: [T, string, LucideIcon?][]
  onChange: (v: T) => void
  className?: string
}) {
  return (
    <div className={cn("grid gap-2", className)}>
      {opciones.map(([v, l, Icono]) => (
        <label
          key={v}
          className={cn(
            "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-white/25 px-3 py-2 text-sm font-semibold text-white hover:border-white has-checked:border-white has-checked:bg-white has-checked:text-[#1a1c1e] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white",
            Icono ? "min-h-13" : "justify-center text-center"
          )}
        >
          <input
            type="radio"
            name={name}
            checked={valor === v}
            onChange={() => onChange(v)}
            className="sr-only"
          />
          {Icono && <Icono aria-hidden className="size-5 flex-none" />}
          {l}
        </label>
      ))}
    </div>
  )
}

function Resultado({
  etiqueta,
  valor,
  detalleTitulo,
  detalle,
  accion,
  href,
  nota,
}: {
  etiqueta: string
  valor: string
  detalleTitulo: string
  detalle: string[]
  accion: string
  href: string
  nota: string
}) {
  return (
    <>
      <div>
        <p className="text-xs font-semibold tracking-[0.06em] uppercase">
          {etiqueta}
        </p>
        <p className="mt-1 text-[28px] leading-tight font-bold">
          {valor} <small className="text-sm font-medium">al mes</small>
        </p>
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-semibold underline underline-offset-4">
            {detalleTitulo}
          </summary>
          {detalle.map((d) => (
            <p key={d} className="mt-2">
              {d}
            </p>
          ))}
        </details>
      </div>
      <Link
        href="/acceso"
        hrefPlataforma={href}
        /* La caja del resultado es blanca en los dos temas: el botón se queda oscuro. */
        className={cn(buttonVariants(), "w-full")}
      >
        {accion}
      </Link>
      <p className="text-center text-xs text-[#50555a]">{nota}</p>
    </>
  )
}

/* ---------- Seguros ---------- */

type Cuida = "hogar" | "incendio" | "vida"
type Rango = "1" | "2" | "3" | "4"

const cuotaSeguro: Record<Cuida, number[]> = {
  hogar: [75_000, 131_000, 216_000, 262_000],
  incendio: [45_000, 79_000, 129_000, 158_000],
  vida: [100_000, 175_000, 288_000, 350_000],
}

const cubre: Record<Cuida, string> = {
  hogar:
    "Te ayuda a reparar tu casa y a reponer tus muebles y electrodomésticos.",
  incendio:
    "Te ayuda a reconstruir paredes, techos y pisos si un incendio o un terremoto los daña.",
  vida: "El seguro paga lo que debas del crédito, y tu familia se queda con la casa sin esa deuda.",
}

export function CotizadorSeguro() {
  const [cuida, setCuida] = useState<Cuida>("hogar")
  const [rango, setRango] = useState<Rango>("2")
  const mes = cuotaSeguro[cuida][Number(rango) - 1]

  return (
    <Cotizador
      titulo="¿Cuánto me costaría un seguro?"
      texto="Toca dos respuestas y te decimos un valor aproximado."
      resultado={
        <Resultado
          etiqueta="Pagarías cerca de"
          valor={`${rango === "4" ? "desde " : ""}${formatCOP(mes)}`}
          detalleTitulo="¿Qué me cubre?"
          detalle={[
            `Es como ${formatCOP(Math.round(mes / 3000) * 100)} al día.`,
            cubre[cuida],
          ]}
          accion="Quiero este seguro"
          href={`/plataforma/proteccion/cotizar?seguro=${cuida}`}
          nota="Valor aproximado, lo confirma la aseguradora."
        />
      }
    >
      <Pregunta n={1} titulo="¿Qué quieres cuidar?">
        <Opciones
          name="cuida"
          valor={cuida}
          onChange={setCuida}
          className="md:grid-cols-3"
          opciones={[
            ["hogar", "Mi casa y mis cosas", House],
            ["incendio", "Solo la construcción", ShieldCheck],
            ["vida", "Mi familia, si debo un crédito", Users],
          ]}
        />
      </Pregunta>
      <Pregunta
        n={2}
        titulo={
          cuida === "vida"
            ? "¿Cuánto le debes al banco, más o menos?"
            : "¿Cuánto vale tu casa o apartamento, más o menos?"
        }
      >
        <Opciones
          name="rango"
          valor={rango}
          onChange={setRango}
          className="sm:grid-cols-2 xl:grid-cols-4"
          opciones={[
            ["1", "Menos de $ 250 millones"],
            ["2", "Entre $ 250 y 450 millones"],
            ["3", "Entre $ 450 y 700 millones"],
            ["4", "Más de $ 700 millones"],
          ]}
        />
      </Pregunta>
    </Cotizador>
  )
}
