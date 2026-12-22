"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import { buttonVariants } from "@/components/ui/button"
import { darkGradient } from "@/components/site/blocks"
import { campoOscuro, Field, Input, Label, Select } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const destinos = [
  ["proyectos", "Proyectos"],
  ["ventas", "Usados"],
] as const

type Destino = (typeof destinos)[number][0]

export function HomeSearch() {
  const router = useRouter()
  const [destino, setDestino] = useState<Destino>("proyectos")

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
      className={cn(
        darkGradient,
        "on-dark relative z-10 mx-4 -mt-20 flex flex-col gap-5 rounded-2xl px-6 pt-6 pb-7 text-white shadow-[0_24px_60px_rgb(0_0_0/0.3)] sm:mx-10 lg:mx-16"
      )}
    >
      <fieldset className="flex w-full flex-none gap-0.5 rounded-lg border border-white/25 bg-black/45 p-0.5 lg:w-fit">
        <legend className="sr-only">¿Qué quieres buscar?</legend>
        {destinos.map(([value, label]) => (
          <label
            key={value}
            className="flex min-h-[30px] min-w-[108px] cursor-pointer items-center justify-center rounded-md px-2.5 text-sm font-semibold text-[#e4e7ea] hover:bg-white/15 has-checked:bg-white has-checked:text-[#1a1c1e] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white max-lg:flex-1 sm:min-w-[120px]"
          >
            <input
              type="radio"
              name="destino"
              value={value}
              checked={destino === value}
              onChange={() => setDestino(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-end gap-4">
        <Field className="min-w-[200px] flex-[1_1_220px]">
          <Label htmlFor="inmueble" className="text-white">
            Tipo de inmueble
          </Label>
          <Select
            id="inmueble"
            name="inmueble"
            defaultValue=""
            className={campoOscuro}
          >
            <option value="" disabled>
              Selecciona el tipo
            </option>
            <option>Casa</option>
            <option>Apartamento</option>
            <option>Lote</option>
            <option>Local comercial</option>
            <option>Oficina</option>
          </Select>
        </Field>
        <Field className="min-w-[260px] flex-[1_1_280px]">
          <Label htmlFor="zona" className="text-white">
            Zona o ciudad
          </Label>
          <Input
            id="zona"
            name="zona"
            placeholder="¿Dónde quieres vivir?"
            className={campoOscuro}
          />
        </Field>
        <button
          type="submit"
          className={cn(buttonVariants(), "cursor-pointer")}
        >
          {destino === "ventas" ? "Buscar inmuebles" : "Buscar proyectos"}
        </button>
      </div>
    </form>
  )
}
