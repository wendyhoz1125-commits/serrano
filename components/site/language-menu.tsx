"use client"

import { ChevronDown, Globe } from "lucide-react"
import { useEffect, useSyncExternalStore } from "react"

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
  return () => {
    window.removeEventListener("storage", cb)
    window.removeEventListener("serrano:idioma", cb)
  }
}

/* Los nombres de los idiomas se muestran en el idioma activo:
   en español, "Español" e "Inglés"; en inglés, "Spanish" y "English".
   Por ahora solo cambia el selector: el contenido del sitio sigue en español. */
const nombres: Record<Idioma, Record<Idioma, string>> = {
  es: { es: "Español", en: "Inglés" },
  en: { es: "Spanish", en: "English" },
}

export function LanguageMenu() {
  const activo = useSyncExternalStore(subscribe, read, () => "es" as Idioma)

  useEffect(() => {
    document.documentElement.lang = activo
  }, [activo])

  function elegir(i: Idioma, e: React.MouseEvent<HTMLButtonElement>) {
    try {
      localStorage.setItem(KEY, i)
    } catch {}
    window.dispatchEvent(new Event("serrano:idioma"))
    e.currentTarget.closest("details")?.removeAttribute("open")
  }

  return (
    <details data-autoclose className="group/lng relative flex-none">
      <summary
        aria-label={`${activo === "es" ? "Idioma" : "Language"}: ${nombres[activo][activo]}`}
        className="flex h-8 cursor-pointer list-none items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium marker:hidden outline-none transition-colors hover:bg-muted hover:text-foreground group-open/lng:bg-muted group-open/lng:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 on-dark:text-white on-dark:hover:bg-white/15 on-dark:hover:text-white on-dark:group-open/lng:bg-white/15 on-dark:group-open/lng:text-white [&::-webkit-details-marker]:hidden"
      >
        <Globe aria-hidden className="size-4" />
        <span>{activo.toUpperCase()}</span>
        <ChevronDown aria-hidden className="size-3.5" />
      </summary>
      <div
        role="group"
        aria-label={activo === "es" ? "Idioma" : "Language"}
        className="absolute top-full right-0 z-60 flex min-w-40 flex-col gap-0.5 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10"
      >
        {(["es", "en"] as const).map((i) => (
          <button
            key={i}
            type="button"
            lang={activo}
            aria-current={activo === i ? "true" : undefined}
            onClick={(e) => elegir(i, e)}
            className={cn(
              "flex min-h-8 w-full cursor-pointer items-center justify-between rounded-md px-2 text-left text-sm hover:bg-accent",
              activo === i && "bg-accent font-medium"
            )}
          >
            {nombres[activo][i]}
            {activo === i && <span aria-hidden>✓</span>}
          </button>
        ))}
      </div>
    </details>
  )
}
