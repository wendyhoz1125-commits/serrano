"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { buttonVariants } from "@/components/ui/button"
import { Field, Input, Label, Select } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const destinos = [
  ["ventas", "Ventas"],
  ["proyectos", "Proyectos"],
] as const

type Destino = (typeof destinos)[number][0]

export function HomeSearch() {
  const router = useRouter()
  const [destino, setDestino] = useState<Destino>("ventas")

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const params = new URLSearchParams()
    const zona = String(data.get("zona") ?? "").trim()
    const inmueble = String(data.get("inmueble") ?? "")
    if (zona) params.set("zona", zona)
    if (inmueble) params.set("inmueble", inmueble)
    const qs = params.toString()
    router.push(`/${destino}${qs ? `?${qs}` : ""}`)
  }

  return (
    <form
      role="search"
      aria-label="Buscar inmuebles"
      onSubmit={onSubmit}
      className="relative z-10 -mt-20 flex flex-col gap-5 rounded-xl border border-border bg-card px-6 pt-6 pb-7 shadow-[0_16px_40px_rgb(26_28_30/0.16)]"
    >
      <fieldset className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <legend className="sr-only">¿Qué quieres buscar?</legend>
        <span aria-hidden className="font-semibold text-foreground">
          Quiero ver
        </span>
        {destinos.map(([value, label]) => (
          <label
            key={value}
            className="flex cursor-pointer items-center gap-2.5 font-semibold text-foreground"
          >
            <input
              type="radio"
              name="destino"
              value={value}
              checked={destino === value}
              onChange={() => setDestino(value)}
              className="size-5 cursor-pointer accent-primary"
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-end gap-4">
        <Field className="min-w-[260px] flex-[1_1_280px]">
          <Label htmlFor="zona">Zona o ciudad</Label>
          <Input id="zona" name="zona" placeholder="¿Dónde quieres vivir?" />
        </Field>
        <Field className="min-w-[200px] flex-[1_1_220px]">
          <Label htmlFor="inmueble">Tipo de inmueble</Label>
          <Select id="inmueble" name="inmueble" defaultValue="">
            <option value="" disabled>
              Selecciona el tipo
            </option>
            <option>Casa</option>
            <option>Apartamento</option>
            <option>Lote</option>
            <option>Local comercial</option>
          </Select>
        </Field>
        <button type="submit" className={cn(buttonVariants(), "cursor-pointer")}>
          {destino === "ventas" ? "Buscar inmuebles" : "Buscar proyectos"}
        </button>
      </div>
    </form>
  )
}
