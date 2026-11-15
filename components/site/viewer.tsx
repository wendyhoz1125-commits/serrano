"use client"

import { X } from "lucide-react"
import { useEffect, useRef } from "react"

/** Visor a pantalla completa sobre fondo oscuro: se cierra con el botón o con Escape y bloquea el scroll de la página. */
export function Viewer({
  title,
  subtitle,
  onClose,
  children,
  footer,
}: {
  title: string
  subtitle: string
  onClose: () => void
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  const cerrar = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    cerrar.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      previo?.focus?.()
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title}. ${subtitle}`}
      className="on-dark fixed inset-0 z-[100] flex flex-col gap-5 bg-[#0b0c0d]/85 px-5 py-5 text-white backdrop-blur-sm md:px-12 md:py-6"
    >
      <div className="flex items-center justify-between gap-6">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <b className="font-heading text-2xl font-semibold md:text-[24px]">
            {title}
          </b>
          <span aria-live="polite" className="text-lg text-[#d5d9dd]">
            {subtitle}
          </span>
        </div>
        <button
          ref={cerrar}
          type="button"
          onClick={onClose}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-white px-4 text-sm font-medium hover:bg-white/15"
        >
          <X aria-hidden className="size-5" strokeWidth={2.4} />
          Cerrar
        </button>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center gap-4 md:gap-7">
        {children}
      </div>
      {footer}
    </div>
  )
}

/** Flecha lateral de los visores. */
export function Flecha({
  dir,
  onClick,
  label,
}: {
  dir: "izq" | "der"
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-white/70 bg-black/30 text-3xl leading-none hover:bg-white/20"
    >
      {dir === "izq" ? "‹" : "›"}
    </button>
  )
}
