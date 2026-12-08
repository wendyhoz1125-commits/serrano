"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"

import { Photo } from "@/components/photo"
import { cn } from "@/lib/utils"

const TOTAL = 3
const flecha =
  "absolute top-1/2 z-30 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white text-[#1a1c1e] shadow-md after:absolute after:-inset-1"

/** Fotos de una tarjeta, con flechas y puntos. Hasta que haya fotos reales usa tres de muestra. */
export function FotosCard({ tone, label }: { tone: number; label: string }) {
  const [i, setI] = useState(0)
  const ir = (d: number) => setI((x) => (x + d + TOTAL) % TOTAL)

  return (
    <>
      <Photo
        tone={tone + i}
        label={i === 0 ? label : `${label}, foto ${i + 1}`}
      />
      <button
        type="button"
        aria-label="Foto anterior"
        onClick={() => ir(-1)}
        className={cn(flecha, "left-2.5")}
      >
        <ChevronLeft aria-hidden className="size-5" />
      </button>
      <button
        type="button"
        aria-label="Foto siguiente"
        onClick={() => ir(1)}
        className={cn(flecha, "right-2.5")}
      >
        <ChevronRight aria-hidden className="size-5" />
      </button>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-[50px] z-10 flex justify-center gap-1.5"
      >
        {Array.from({ length: TOTAL }, (_, n) => (
          <i
            key={n}
            className={cn(
              "size-[11px] rounded-full border border-black/30",
              n === i ? "bg-white" : "bg-white/55"
            )}
          />
        ))}
      </span>
    </>
  )
}
