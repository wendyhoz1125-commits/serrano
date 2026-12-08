"use client"

import Link from "@/components/site/link"
import { useState } from "react"
import {
  Banknote,
  House,
  KeyRound,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react"

import { Container, darkGradient, Eyebrow } from "@/components/site/blocks"
import { buttonVariants } from "@/components/ui/button"
import { campoOscuro, Input, Select } from "@/components/ui/input"
import { formatCOP } from "@/lib/format"
import { cn } from "@/lib/utils"

/* Cotizadores de Seguros y Créditos: pocas preguntas y un valor aproximado. Los valores son de ejemplo. */

function Cotizador({
  titulo,
  texto,
  children,
  resultado,
}: {
  titulo: string
  texto: string
  children: React.ReactNode
  resultado: React.ReactNode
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
        <div className="grid items-center gap-x-7 gap-y-6 lg:grid-cols-[minmax(0,1fr)_320px]">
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

function Pregunta({
  n,
  titulo,
  children,
  className,
}: {
  n: number
  titulo: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="mb-2.5 flex items-center gap-2 font-semibold text-white">
        <span
          aria-hidden
          className="flex size-[22px] flex-none items-center justify-center rounded-full border border-white/50 text-xs"
        >
          {n}
        </span>
        {titulo}
      </legend>
      {children}
    </fieldset>
  )
}

function Opciones<T extends string>({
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
        className={cn(
          buttonVariants(),
          "w-full dark:bg-[#1a1c1e] dark:text-white dark:hover:bg-[#3c4044]"
        )}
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

/* ---------- Créditos ---------- */

type Para = "vivienda" | "leasing" | "libre"

/* Supuestos de ejemplo: tasa efectiva anual y porcentaje del inmueble que se financia. */
const condiciones = {
  vivienda: { tasa: 0.12, financia: 0.7, nombre: "Crédito hipotecario" },
  leasing: { tasa: 0.125, financia: 0.8, nombre: "Leasing habitacional" },
  libre: { tasa: 0.22, financia: 1, nombre: "Libre inversión" },
}

function cuotaMensual(monto: number, tasaAnual: number, anos: number) {
  const i = Math.pow(1 + tasaAnual, 1 / 12) - 1
  return (monto * i) / (1 - Math.pow(1 + i, -12 * anos))
}

const pesos = (x: number) =>
  x ? formatCOP(Math.round(x / 1000) * 1000) : "$ —"

export function CotizadorCredito() {
  const [para, setPara] = useState<Para>("vivienda")
  const [valor, setValor] = useState("350000000")
  const [monto, setMonto] = useState("50")
  const [anosCasa, setAnosCasa] = useState("15")
  const [anosLibre, setAnosLibre] = useState("5")

  const libre = para === "libre"
  const c = condiciones[para]
  const base = libre ? Number(monto) * 1_000_000 : Number(valor)
  const prestamo = base * c.financia
  const cuota = cuotaMensual(
    prestamo,
    c.tasa,
    Number(libre ? anosLibre : anosCasa)
  )

  return (
    <Cotizador
      titulo="¿Cuánto pagaría de cuota?"
      texto="Toca tres respuestas y te decimos un valor aproximado."
      resultado={
        <Resultado
          etiqueta="Tu cuota sería cerca de"
          valor={pesos(cuota)}
          detalleTitulo="Ver detalle"
          detalle={[
            `${c.nombre}: te prestarían cerca de ${pesos(prestamo)}.`,
            ...(libre
              ? []
              : [
                  `Tú pondrías de cuota inicial cerca de ${pesos(base - prestamo)}.`,
                ]),
            `Ingresos sugeridos: desde ${pesos(cuota / 0.3)} al mes.`,
          ]}
          accion="Quiero este crédito"
          href="/plataforma/creditos/nueva"
          nota="Valor aproximado, lo confirma la entidad."
        />
      }
    >
      <Pregunta n={1} titulo="¿Para qué lo necesitas?">
        <Opciones
          name="para"
          valor={para}
          onChange={setPara}
          className="md:grid-cols-3"
          opciones={[
            ["vivienda", "Comprar vivienda", House],
            ["leasing", "Leasing habitacional", KeyRound],
            ["libre", "Dinero para lo que necesite", Banknote],
          ]}
        />
      </Pregunta>
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_160px] sm:items-end">
        {libre ? (
          <Pregunta n={2} titulo="¿Cuánto dinero necesitas?">
            <Opciones
              name="monto"
              valor={monto}
              onChange={setMonto}
              className="grid-cols-2 xl:grid-cols-4"
              opciones={[
                ["20", "$ 20 millones"],
                ["50", "$ 50 millones"],
                ["100", "$ 100 millones"],
                ["200", "$ 200 millones"],
              ]}
            />
          </Pregunta>
        ) : (
          <Pregunta n={2} titulo="¿Cuánto vale el inmueble?">
            <Input
              inputMode="numeric"
              autoComplete="off"
              aria-label="Valor del inmueble en pesos"
              placeholder="Ej. $ 350.000.000"
              value={valor ? formatCOP(Number(valor)) : ""}
              onChange={(e) =>
                setValor(e.target.value.replace(/\D/g, "").slice(0, 11))
              }
              className={campoOscuro}
            />
          </Pregunta>
        )}
        <Pregunta n={3} titulo="¿En cuántos años?">
          <Select
            key={libre ? "libre" : "casa"}
            aria-label="Años para pagar"
            value={libre ? anosLibre : anosCasa}
            onChange={(e) =>
              (libre ? setAnosLibre : setAnosCasa)(e.target.value)
            }
            className={campoOscuro}
          >
            {(libre ? ["1", "3", "5", "7"] : ["5", "10", "15", "20"]).map(
              (a) => (
                <option key={a} value={a}>
                  {a} {a === "1" ? "año" : "años"}
                </option>
              )
            )}
          </Select>
        </Pregunta>
      </div>
    </Cotizador>
  )
}
