"use client"

import { useCallback, useEffect, useState } from "react"

import { Photo } from "@/components/photo"
import { Flecha, Viewer } from "@/components/site/viewer"
import { cn } from "@/lib/utils"

const etiquetas = [
  "Fachada",
  "Sala y comedor",
  "Fachada de noche",
  "Terraza",
  "Zona social",
  "Cocina",
  "Alcoba principal",
  "Baño principal",
  "Alcoba 2",
  "Estudio",
  "Zona de lavandería",
  "Parqueadero",
  "Piscina",
  "Gimnasio",
]

/** Todas las fotos: una grande, flechas y tiras de miniaturas. */
function PhotoViewer({
  tone,
  name,
  total,
  start,
  onClose,
}: {
  tone: number
  name: string
  total: number
  start: number
  onClose: () => void
}) {
  const [i, setI] = useState(start)
  const n = Math.min(total, etiquetas.length)
  const ir = useCallback((d: number) => setI((x) => (x + d + n) % n), [n])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") ir(-1)
      if (e.key === "ArrowRight") ir(1)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [ir])

  return (
    <Viewer
      title={name}
      subtitle={`Foto ${i + 1} de ${n} · ${etiquetas[i]}`}
      onClose={onClose}
      footer={
        <div
          role="group"
          aria-label="Miniaturas"
          className="flex justify-center gap-2.5 overflow-x-auto pb-1"
        >
          {etiquetas.slice(0, n).map((e, k) => (
            <button
              key={e}
              type="button"
              aria-label={`Foto ${k + 1}${k === i ? ", seleccionada" : ""}`}
              aria-current={k === i ? "true" : undefined}
              onClick={() => setI(k)}
              className={cn(
                "relative h-[52px] w-[76px] shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 border-transparent opacity-70 transition hover:opacity-100",
                k === i && "border-white opacity-100"
              )}
            >
              <Photo tone={tone + k} label="" />
            </button>
          ))}
        </div>
      }
    >
      <Flecha dir="izq" label="Foto anterior" onClick={() => ir(-1)} />
      <div className="relative h-full max-w-[1080px] flex-1 overflow-hidden rounded-xl bg-[#1a1c1e]">
        <Photo tone={tone + i} label={`${etiquetas[i]} de ${name}`} />
      </div>
      <Flecha dir="der" label="Foto siguiente" onClick={() => ir(1)} />
    </Viewer>
  )
}

export function Gallery({
  tone,
  name,
  more = 7,
}: {
  tone: number
  name: string
  more?: number
}) {
  const [abierto, setAbierto] = useState<number | null>(null)
  const total = 5 + more
  const tile = "relative overflow-hidden rounded-xl"
  const abrir = (k: number) => () => setAbierto(k)

  return (
    <>
      <div className="grid h-[320px] grid-cols-2 grid-rows-[1fr_1fr_1fr] gap-3 sm:h-[432px] sm:grid-cols-[2fr_1fr_1fr] sm:grid-rows-2">
        <button
          type="button"
          aria-label="Ver la foto en grande"
          onClick={abrir(0)}
          className={cn(
            tile,
            "col-span-2 cursor-zoom-in sm:col-span-1 sm:row-span-2"
          )}
        >
          <Photo tone={tone} label={`Fachada de ${name}`} />
        </button>
        <button
          type="button"
          aria-label="Ver la foto en grande"
          onClick={abrir(1)}
          className={cn(tile, "cursor-zoom-in")}
        >
          <Photo tone={tone + 1} label="Sala y comedor" />
        </button>
        <button
          type="button"
          aria-label="Ver la foto en grande"
          onClick={abrir(2)}
          className={cn(tile, "hidden cursor-zoom-in sm:block")}
        >
          <Photo tone={tone + 2} label="Fachada de noche" />
        </button>
        <button
          type="button"
          aria-label="Ver la foto en grande"
          onClick={abrir(3)}
          className={cn(tile, "hidden cursor-zoom-in sm:block")}
        >
          <Photo tone={tone + 3} label="Terraza" />
        </button>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={abrir(4)}
          className={cn(
            tile,
            "cursor-pointer text-center text-xl leading-tight font-bold text-white"
          )}
        >
          <Photo tone={tone + 4} label="Zona social" />
          <span className="absolute inset-0 z-10 flex items-center justify-center bg-[#1a1c1e]/60 p-3 transition-colors hover:bg-[#1a1c1e]/50">
            + {more} fotos
            <br />
            Ver todas
          </span>
        </button>
      </div>
      {abierto !== null && (
        <PhotoViewer
          tone={tone}
          name={name}
          total={total}
          start={abierto}
          onClose={() => setAbierto(null)}
        />
      )}
    </>
  )
}
