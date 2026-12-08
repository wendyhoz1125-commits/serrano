"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { buttonVariants } from "@/components/ui/button"
import {
  campoOscuro,
  Field,
  Input,
  Label,
  Select,
} from "@/components/ui/input"
import { cn } from "@/lib/utils"

const destinos = [
  ["ventas", "Ventas"],
  ["proyectos", "Proyectos"],
] as const

type Destino = (typeof destinos)[number][0]

/**
 * Buscador de la portada: va centrado sobre la foto y, al bajar, se queda fijo bajo la cabecera en una sola fila.
 * El contenedor tiene alto fijo y margen negativo (sube hasta el centro de la foto; el inferior incluye los 80 px de separación) para que el cambio no mueva la página.
 */
export function HomeSearch() {
  const router = useRouter()
  const caja = useRef<HTMLDivElement>(null)
  const [destino, setDestino] = useState<Destino>("ventas")
  const [fijo, setFijo] = useState(false)

  useEffect(() => {
    const revisar = () => {
      const el = caja.current
      if (!el) return
      const tope = parseFloat(getComputedStyle(el).top)
      setFijo(el.getBoundingClientRect().top <= tope + 0.5)
    }
    revisar()
    window.addEventListener("scroll", revisar, { passive: true })
    window.addEventListener("resize", revisar)
    return () => {
      window.removeEventListener("scroll", revisar)
      window.removeEventListener("resize", revisar)
    }
  }, [])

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

  const etiqueta = fijo ? "sr-only" : "text-white"
  const campo = fijo
    ? "min-w-0 flex-1 max-sm:hidden"
    : "w-full max-w-[280px] sm:w-[220px] lg:w-[250px]"

  return (
    <div
      ref={caja}
      className="pointer-events-none sticky top-[61px] z-[45] -mt-[350px] mb-[130px] flex h-[300px] items-start justify-center px-7 sm:-mt-[284px] sm:mb-[176px] sm:h-[188px] sm:px-12 md:top-[69px] lg:-mt-[314px] lg:mb-[206px]"
    >
      <form
        role="search"
        aria-label="Buscar inmuebles"
        onSubmit={onSubmit}
        className={cn(
          "on-dark pointer-events-auto flex w-full",
          fijo
            ? "mt-2 max-w-[880px] items-center gap-2 rounded-xl bg-[rgb(17_18_20/0.94)] p-2 shadow-[0_12px_32px_rgb(0_0_0/0.25)] max-sm:justify-between lg:gap-3 lg:px-3.5 lg:py-2.5"
            : "max-w-[760px] flex-col items-center gap-6 rounded-2xl bg-[linear-gradient(160deg,rgb(8_9_10/0.88)_0%,rgb(17_18_20/0.62)_50%,rgb(60_64_68/0.28)_100%)] px-4 pt-5 pb-6 shadow-[0_24px_60px_rgb(0_0_0/0.3)] sm:px-5 sm:pt-6 sm:pb-7 lg:px-8 lg:pt-7 lg:pb-8"
        )}
      >
        <fieldset className="flex flex-none gap-0.5 rounded-lg border border-white/25 bg-black/45 p-0.5">
          <legend className="sr-only">¿Qué quieres buscar?</legend>
          {destinos.map(([value, label]) => (
            <label
              key={value}
              className={cn(
                "flex min-h-[30px] cursor-pointer items-center justify-center rounded-md px-2.5 text-sm font-semibold text-[#e4e7ea] hover:bg-white/15 has-checked:bg-white has-checked:text-[#1a1c1e] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-white",
                !fijo && "min-w-[108px] sm:min-w-[120px]"
              )}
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
        <div
          className={cn(
            "flex",
            fijo
              ? "min-w-0 items-center gap-2 sm:flex-1"
              : "w-full flex-col items-center gap-4 sm:flex-row sm:items-end sm:justify-center sm:gap-3"
          )}
        >
          <Field className={campo}>
            <Label htmlFor="zona" className={etiqueta}>
              Zona o ciudad
            </Label>
            <Input
              id="zona"
              name="zona"
              placeholder="¿Dónde quieres vivir?"
              className={campoOscuro}
            />
          </Field>
          <Field className={campo}>
            <Label htmlFor="inmueble" className={etiqueta}>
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
            </Select>
          </Field>
          <button
            type="submit"
            className={cn(
              buttonVariants(),
              "flex-none cursor-pointer",
              !fijo && "max-sm:w-full max-sm:max-w-[280px]"
            )}
          >
            {destino === "ventas" ? "Buscar inmuebles" : "Buscar proyectos"}
          </button>
        </div>
      </form>
    </div>
  )
}
