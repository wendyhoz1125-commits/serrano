"use client"

import { useState } from "react"

import Link from "@/components/site/link"
import { Meta } from "@/components/site/cards"
import { PlanViewer, Plano } from "@/components/site/project-media"
import { buttonVariants } from "@/components/ui/button"
import { Label, Select } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import type { Typology } from "@/lib/data"
import { formatCOP } from "@/lib/format"
import { useNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

const CUOTAS = [12, 24, 36, 48, 60]

/** Una cifra del simulador: etiqueta, valor grande, control y mínimo/máximo. */
function Control({
  label,
  valor,
  min,
  max,
  paso,
  onChange,
}: {
  label: string
  valor: number
  min: number
  max: number
  paso: number
  onChange: (v: number) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label>{label}</Label>
      <b className="text-[32px] leading-tight">{formatCOP(valor)}</b>
      <Slider
        min={min}
        max={max}
        step={paso}
        value={valor}
        onValueChange={(v) => onChange(v as number)}
        aria-label={label}
      />
      <div className="flex justify-between gap-4 text-sm">
        <span className="flex flex-col">
          <b>{formatCOP(min)}</b>
          <span className="text-muted-foreground">Mínimo</span>
        </span>
        <span className="flex flex-col text-right">
          <b>{formatCOP(max)}</b>
          <span className="text-muted-foreground">Máximo</span>
        </span>
      </div>
    </div>
  )
}

/**
 * Tipologías del proyecto: a la izquierda se elige la tipología y se ve su plano; a la derecha se simula
 * el plan de pagos de esa tipología. "Quiero más información" lleva a iniciar sesión o registrarse.
 */
export function Tipologias({
  project,
  typologies,
}: {
  project: string
  typologies: Typology[]
}) {
  const sesion = useNombre()
  const [i, setI] = useState(0)
  const [ampliado, setAmpliado] = useState(false)
  const t = typologies[i]
  const precio = t.price

  const minIni = Math.round(precio * 0.3)
  const maxIni = Math.round(precio * 0.5)
  const minSep = Math.round(precio * 0.01)
  const [ini, setIni] = useState<number | null>(null)
  const [sep, setSep] = useState<number | null>(null)
  const [cuotas, setCuotas] = useState(36)

  /* Al cambiar de tipología los valores vuelven al mínimo; si no, se ajustan a sus límites. */
  const cuotaInicial = Math.min(Math.max(ini ?? minIni, minIni), maxIni)
  const separacion = Math.min(Math.max(sep ?? minSep, minSep), cuotaInicial)
  const mensual = Math.max(0, cuotaInicial - separacion) / cuotas
  const saldo = precio - cuotaInicial

  return (
    <section aria-labelledby="tipologias" className="@container">
      <div className="grid gap-x-8 gap-y-10 rounded-3xl bg-muted p-5 sm:p-8 @min-[640px]:grid-cols-2 [&_[data-slot=slider-thumb]]:size-5 [&_[data-slot=slider-track]]:bg-border">
        <div className="flex flex-col gap-6">
          <h2 id="tipologias" className="text-center text-[28px]">
            Tipologías
          </h2>
          <Select
            aria-label="Elige una tipología"
            value={String(i)}
            onChange={(e) => {
              setI(Number(e.target.value))
              setIni(null)
              setSep(null)
            }}
          >
            {typologies.map((x, k) => (
              <option key={x.name} value={k}>
                {x.name} - {x.area} m²
              </option>
            ))}
          </Select>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-label={`Ver el plano de la ${t.name.toLowerCase()} en pantalla completa`}
            onClick={() => setAmpliado(true)}
            className="flex aspect-[700/540] w-full cursor-zoom-in items-center justify-center rounded-xl bg-background p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Plano t={t} />
          </button>
          {ampliado && (
            <PlanViewer
              project={project}
              typologies={typologies}
              start={i}
              onClose={() => setAmpliado(false)}
            />
          )}
          <div className="flex flex-col gap-2">
            <h3 className="text-xl">{t.name}</h3>
            <span>Desde {formatCOP(t.price)}</span>
            <p>{t.description}</p>
          </div>
          <Meta
            items={[`${t.area} m²`, `${t.beds} hab.`, `${t.baths} baños`]}
          />
        </div>

        <div className="flex flex-col gap-6">
          <h2 className="text-[28px]">Simula tu plan de pagos</h2>
          <Control
            label="Cuota inicial"
            valor={cuotaInicial}
            min={minIni}
            max={maxIni}
            paso={1000}
            onChange={setIni}
          />
          <Control
            label="Separación"
            valor={separacion}
            min={minSep}
            max={cuotaInicial}
            paso={1000}
            onChange={setSep}
          />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex min-w-48 flex-1 flex-col gap-2">
              <Label>Cuotas mensuales</Label>
              <Select
                value={String(cuotas)}
                onChange={(e) => setCuotas(Number(e.target.value))}
              >
                {CUOTAS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </Select>
            </label>
            <b className="text-xl whitespace-nowrap">{formatCOP(mensual)}</b>
          </div>
          <dl className="flex flex-col">
            <div className="flex items-baseline justify-between gap-4 py-2">
              <dt>
                <span className="text-muted-foreground">Saldo final · </span>
                <b>Mes {cuotas + 1}</b>
              </dt>
              <dd className="text-xl font-bold whitespace-nowrap">
                {formatCOP(saldo)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t-2 border-foreground py-3">
              <dt className="font-bold">Precio total desde</dt>
              <dd className="text-xl font-bold whitespace-nowrap">
                {formatCOP(precio)}
              </dd>
            </div>
          </dl>
          <Link
            href={
              sesion
                ? "/plataforma/creditos/nueva"
                : "/acceso?modo=login&volver=/plataforma/creditos/nueva"
            }
            className={cn(buttonVariants(), "ml-auto w-fit")}
          >
            Solicita crédito
          </Link>
          <p className="text-sm text-muted-foreground">
            *Valores de referencia, pueden cambiar.
            {!sesion &&
              " Crea tu cuenta o inicia sesión para iniciar el proceso y conocer más opciones de financiación."}
          </p>
        </div>
      </div>
    </section>
  )
}
