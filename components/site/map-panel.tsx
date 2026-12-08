"use client"

import Link from "@/components/site/link"
import { Maximize2, Minimize2, Minus, Plus } from "lucide-react"
import { useEffect, useState } from "react"

import { Photo } from "@/components/photo"
import { cn } from "@/lib/utils"

export type MapPin = {
  label: string
  left: number
  top: number
  href: string
  selected?: boolean
}

/** Calles dibujadas en SVG (marcador de posición hasta tener un mapa real). */
function StreetsSvg({ wide }: { wide?: boolean }) {
  return wide ? (
    <svg
      viewBox="0 0 1136 440"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className="absolute inset-0 size-full transition-transform duration-700 ease-out group-hover:scale-[1.06]"
    >
      <rect width="1136" height="440" fill="#E4E7EA" />
      <path d="M-20 330 C 200 300, 360 380, 560 330 S 900 250, 1160 290" fill="none" stroke="#D0CDCA" strokeWidth="30" />
      <rect x="430" y="120" width="130" height="80" rx="10" fill="#DCEBE3" />
      <rect x="800" y="250" width="150" height="90" rx="10" fill="#DCEBE3" />
      <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
        <path d="M0 70H1136M0 150H1136M0 230H1136M0 300H1136M0 380H1136" strokeWidth="12" />
        <path d="M110 0V440M260 0V440M400 0V440M580 0V440M740 0V440M900 0V440M1040 0V440" strokeWidth="12" />
        <path d="M-20 400L760 -20" strokeWidth="22" />
      </g>
    </svg>
  ) : (
    <svg
      viewBox="0 0 400 940"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className="absolute inset-0 size-full transition-transform duration-700 ease-out group-hover:scale-[1.06]"
    >
      <rect width="400" height="940" fill="#E4E7EA" />
      <path d="M-20 700 C 100 660, 220 760, 420 690" fill="none" stroke="#D0CDCA" strokeWidth="30" />
      <rect x="40" y="150" width="110" height="80" rx="10" fill="#DCEBE3" />
      <rect x="250" y="420" width="120" height="90" rx="10" fill="#DCEBE3" />
      <rect x="60" y="560" width="100" height="70" rx="10" fill="#DCEBE3" />
      <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
        <path d="M0 90H400M0 220H400M0 350H400M0 480H400M0 610H400M0 760H400M0 860H400" strokeWidth="12" />
        <path d="M60 0V940M170 0V940M280 0V940M360 0V940" strokeWidth="12" />
        <path d="M-20 820L420 120" strokeWidth="20" />
        <path d="M-20 300L360 940" strokeWidth="16" />
      </g>
    </svg>
  )
}

function Zoom({
  ampliado,
  onAmpliar,
}: {
  ampliado?: boolean
  /** Si se pasa, se muestra el botón para ver el mapa a pantalla completa. */
  onAmpliar?: () => void
}) {
  return (
    <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
      {[
        { label: "Acercar", Icon: Plus, onClick: undefined },
        { label: "Alejar", Icon: Minus, onClick: undefined },
        ...(onAmpliar
          ? [
              {
                label: ampliado ? "Salir de pantalla completa" : "Ver el mapa en pantalla completa",
                Icon: ampliado ? Minimize2 : Maximize2,
                onClick: onAmpliar,
              },
            ]
          : []),
      ].map(({ label, Icon, onClick }) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          onClick={onClick}
          className="flex size-12 cursor-pointer items-center justify-center rounded-lg border border-border bg-card transition-colors hover:border-input hover:bg-muted"
        >
          <Icon aria-hidden className="size-6" strokeWidth={2.4} />
        </button>
      ))}
    </div>
  )
}

export function MapPanel({
  pins,
  popup,
  title,
  className,
}: {
  pins: MapPin[]
  popup?: {
    href: string
    tone: number
    name: string
    location: string
    data: string
    price: string
  }
  title: string
  className?: string
}) {
  const [ampliado, setAmpliado] = useState(false)

  /* A pantalla completa: Esc la cierra y la página de atrás no se desplaza. */
  useEffect(() => {
    if (!ampliado) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAmpliado(false)
    }
    document.addEventListener("keydown", onKey)
    const previo = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = previo
    }
  }, [ampliado])

  return (
    <aside
      aria-label={title}
      role={ampliado ? "dialog" : undefined}
      aria-modal={ampliado ? true : undefined}
      className={cn(
        "group relative overflow-hidden bg-[#e4e7ea]",
        ampliado
          ? "fixed inset-0 z-[80] h-dvh rounded-none"
          : "h-[520px] rounded-xl lg:sticky lg:top-24 lg:h-[min(calc(100dvh-8rem),860px)] lg:min-h-[560px]",
        className
      )}
    >
      <StreetsSvg wide={ampliado} />
      {pins.map((p) => (
        <Link
          key={p.label + p.left}
          href={p.href}
          style={{ left: `${p.left}%`, top: `${p.top}%` }}
          className={cn(
            "absolute z-[1] -translate-x-1/2 -translate-y-full rounded-full px-3.5 py-2 text-base leading-tight font-bold whitespace-nowrap shadow-[0_4px_12px_rgb(26_28_30/0.28)] transition-transform duration-150 after:absolute after:bottom-[-6px] after:left-1/2 after:-z-10 after:size-3 after:-translate-x-1/2 after:rotate-45 after:rounded-sm after:bg-inherit hover:scale-105",
            p.selected
              ? "border-2 border-primary bg-card text-primary after:border-r-2 after:border-b-2 after:border-primary"
              : "bg-primary text-primary-foreground"
          )}
        >
          {p.label}
        </Link>
      ))}
      <div className="absolute top-4 left-4 z-10 max-w-[calc(100%-96px)] rounded-lg bg-card px-4 py-3 text-base font-semibold shadow-[0_4px_12px_rgb(26_28_30/0.18)]">
        {title}
        <span className="block font-normal text-muted-foreground">
          Mueve el mapa para actualizar resultados
        </span>
      </div>
      <Zoom ampliado={ampliado} onAmpliar={() => setAmpliado((v) => !v)} />
      {popup && (
      <Link
        href={popup.href}
        className={cn(
          "absolute inset-x-4 bottom-4 z-10 flex items-center gap-3.5 rounded-xl bg-card p-3 shadow-[0_12px_32px_rgb(26_28_30/0.22)]",
          ampliado && "sm:right-auto sm:w-[440px]"
        )}
      >
        <div className="relative size-[96px] flex-none overflow-hidden rounded-xl">
          <Photo tone={popup.tone} label={popup.name} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-muted-foreground">{popup.location}</span>
          <b className="font-heading text-xl leading-tight">{popup.name}</b>
          <span className="text-base font-medium">{popup.data}</span>
          <span className="text-xl font-bold whitespace-nowrap">{popup.price}</span>
        </div>
      </Link>
      )}
    </aside>
  )
}

/** Mapa pequeño de la ubicación (fichas). */
export function LocationMap({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={`Mapa de la ubicación de ${label}`}
      className="group relative h-80 overflow-hidden rounded-xl bg-[#e4e7ea]"
    >
      <StreetsSvg wide />
      <span className="absolute top-[58%] left-1/2 -translate-x-1/2 -translate-y-full rounded-full border-2 border-primary bg-card px-3.5 py-2 text-base font-bold text-primary shadow-[0_4px_12px_rgb(26_28_30/0.28)] after:absolute after:bottom-[-6px] after:left-1/2 after:size-3 after:-translate-x-1/2 after:rotate-45 after:rounded-sm after:border-r-2 after:border-b-2 after:border-primary after:bg-white">
        {label}
      </span>
      <Zoom />
    </div>
  )
}
