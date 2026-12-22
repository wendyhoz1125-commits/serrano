"use client"

import { ChevronDown } from "lucide-react"

import Link from "@/components/site/link"
import { buttonVariants } from "@/components/ui/button"
import { useTipoCliente } from "@/lib/session"
import { cn } from "@/lib/utils"

/** Lo que puede publicar la cuenta: los proyectos, solo las constructoras. */
export function useOpcionesPublicar() {
  const inmueble = { titulo: "Publicar inmueble", href: "/plataforma/publicar" }
  return useTipoCliente() === "constructora"
    ? [
        inmueble,
        { titulo: "Publicar proyecto", href: "/plataforma/publicar/proyecto" },
      ]
    : [inmueble]
}

/** Botón «Publicar» de Mis inmuebles y proyectos: con una sola opción va directo. */
export function PublicarMenu() {
  const opciones = useOpcionesPublicar()
  if (opciones.length === 1)
    return (
      <Link
        href={opciones[0].href}
        className={cn(buttonVariants(), "max-sm:w-full")}
      >
        {opciones[0].titulo}
      </Link>
    )
  return (
    <details data-autoclose className="group/pub relative max-sm:w-full">
      <summary
        aria-haspopup="menu"
        className={cn(
          buttonVariants(),
          "cursor-pointer list-none max-sm:w-full [&::-webkit-details-marker]:hidden"
        )}
      >
        Publicar
        <ChevronDown aria-hidden className="size-4" />
      </summary>
      <div
        role="menu"
        className="absolute top-full right-0 z-30 mt-2 flex w-[220px] max-w-[calc(100vw-40px)] flex-col gap-0.5 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 max-sm:w-full"
      >
        {opciones.map((o) => (
          <Link
            key={o.titulo}
            href={o.href}
            role="menuitem"
            className="flex min-h-8 items-center rounded-md px-2 text-sm hover:bg-accent"
          >
            {o.titulo}
          </Link>
        ))}
      </div>
    </details>
  )
}
