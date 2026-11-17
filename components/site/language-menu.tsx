"use client"

import { ChevronDown, Globe } from "lucide-react"
import { useEffect, useSyncExternalStore } from "react"

import { CLAVE_MONEDA, leerMoneda, type Moneda } from "@/lib/moneda"
import { cn } from "@/lib/utils"

type Idioma = "es" | "en"
const KEY = "serrano:idioma"

function read(): Idioma {
  try {
    return localStorage.getItem(KEY) === "en" ? "en" : "es"
  } catch {
    return "es"
  }
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb)
  window.addEventListener("serrano:idioma", cb)
  window.addEventListener("serrano:moneda", cb)
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener("serrano:idioma", cb)
    window.removeEventListener("serrano:moneda", cb)
  }
}

/* Los nombres se muestran en el idioma activo.
   Por ahora solo cambia el selector de idioma: el contenido del sitio sigue en español.
   Los precios se convierten con una tasa de ejemplo (lib/moneda.ts). */
const idiomas: Record<Idioma, Record<Idioma, string>> = {
  es: { es: "Español", en: "Inglés" },
  en: { es: "Spanish", en: "English" },
}
const monedas: Record<Idioma, Record<Moneda, string>> = {
  es: { COP: "Pesos colombianos", USD: "Dólares" },
  en: { COP: "Colombian pesos", USD: "US dollars" },
}

/* Un solo selector para idioma y moneda: botón "ES · COP" con dos grupos. */
export function LanguageMenu() {
  const activo = useSyncExternalStore(subscribe, read, () => "es" as Idioma)
  const moneda = useSyncExternalStore(subscribe, leerMoneda, () => "COP" as Moneda)

  useEffect(() => {
    document.documentElement.lang = activo
  }, [activo])

  function elegirIdioma(i: Idioma, e: React.MouseEvent<HTMLButtonElement>) {
    try {
      localStorage.setItem(KEY, i)
    } catch {}
    window.dispatchEvent(new Event("serrano:idioma"))
    e.currentTarget.closest("details")?.removeAttribute("open")
  }

  function elegirMoneda(m: Moneda, e: React.MouseEvent<HTMLButtonElement>) {
    try {
      localStorage.setItem(CLAVE_MONEDA, m)
    } catch {}
    window.dispatchEvent(new Event("serrano:moneda"))
    e.currentTarget.closest("details")?.removeAttribute("open")
  }

  const es = activo === "es"
  const opcion = (sel: boolean) =>
    cn(
      "flex min-h-8 w-full cursor-pointer items-center justify-between gap-3 rounded-md px-2 text-left text-sm hover:bg-accent",
      sel && "bg-accent font-medium"
    )
  const titulo = "px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground"

  return (
    <details data-autoclose className="group/lng relative flex-none">
      <summary
        aria-label={`${es ? "Idioma y moneda" : "Language and currency"}: ${idiomas[activo][activo]}, ${monedas[activo][moneda]}`}
        className="flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium marker:hidden outline-none transition-colors hover:bg-muted hover:text-foreground group-open/lng:bg-muted group-open/lng:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 on-dark:text-white on-dark:hover:bg-white/15 on-dark:hover:text-white on-dark:group-open/lng:bg-white/15 on-dark:group-open/lng:text-white [&::-webkit-details-marker]:hidden"
      >
        <Globe aria-hidden className="size-4" />
        <span>
          {activo.toUpperCase()} · {moneda}
        </span>
        <ChevronDown aria-hidden className="size-3.5" />
      </summary>
      <div className="absolute top-full right-0 z-60 flex min-w-60 flex-col gap-0.5 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">
        <div role="group" aria-label={es ? "Idioma" : "Language"} className="flex flex-col gap-0.5">
          <p className={titulo}>{es ? "Idioma" : "Language"}</p>
          {(["es", "en"] as const).map((i) => (
            <button
              key={i}
              type="button"
              lang={activo}
              aria-current={activo === i ? "true" : undefined}
              onClick={(e) => elegirIdioma(i, e)}
              className={opcion(activo === i)}
            >
              {idiomas[activo][i]}
              {activo === i && <span aria-hidden>✓</span>}
            </button>
          ))}
        </div>
        <div aria-hidden className="my-1 h-px bg-border" />
        <div role="group" aria-label={es ? "Moneda" : "Currency"} className="flex flex-col gap-0.5">
          <p className={titulo}>{es ? "Moneda" : "Currency"}</p>
          {(["COP", "USD"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-current={moneda === m ? "true" : undefined}
              onClick={(e) => elegirMoneda(m, e)}
              className={opcion(moneda === m)}
            >
              <span>
                {monedas[activo][m]} <span className="text-muted-foreground">({m})</span>
              </span>
              {moneda === m && <span aria-hidden>✓</span>}
            </button>
          ))}
        </div>
      </div>
    </details>
  )
}
