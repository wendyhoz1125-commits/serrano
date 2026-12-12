"use client"

import { Maximize2, Minus, Plus, RotateCw } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"

import { Photo } from "@/components/photo"
import { Flecha, Viewer } from "@/components/site/viewer"
import { Button } from "@/components/ui/button"
import { formatCOP } from "@/lib/format"
import type { Typology } from "@/lib/data"
import { cn } from "@/lib/utils"

const letra = (t: Typology) => t.name.replace(/^Tipo\s+/i, "")

/* ---------- Planos ---------- */

const fuente = {
  fontFamily: "Inter, system-ui, sans-serif",
  fontSize: 15,
  fontWeight: 600,
  fill: "#2a2d30",
}

/** Plano de una tipología (ilustración de muestra hasta tener los planos reales). */
export function Plano({ t }: { t: Typology }) {
  return (
    <svg
      viewBox="0 0 700 560"
      role="img"
      aria-label={`Plano de la ${t.name.toLowerCase()}, ${t.area} metros cuadrados`}
      preserveAspectRatio="xMidYMid meet"
      className="h-full w-full"
    >
      <rect
        x="20"
        y="20"
        width="660"
        height="440"
        fill="#f8f9fa"
        stroke="#1a1c1e"
        strokeWidth="6"
      />
      <g stroke="#1a1c1e" strokeWidth="4" fill="none" strokeLinecap="square">
        <path d="M20 230H680" />
        <path d="M190 20V230" />
        <path d="M360 20V230" />
        <path d="M440 20V230" />
        <path d="M360 230V460" />
        <path d="M520 230V460" />
        <path d="M520 330H680" />
      </g>
      <g fill="#fff" stroke="#1a1c1e" strokeWidth="3">
        <rect x="150" y="224" width="60" height="12" />
        <rect x="320" y="224" width="60" height="12" />
        <rect x="400" y="224" width="60" height="12" />
        <rect x="354" y="320" width="12" height="60" />
        <rect x="514" y="270" width="12" height="60" />
        <rect x="590" y="324" width="60" height="12" />
      </g>
      <g fill="none" stroke="#6e747a" strokeWidth="2">
        <path d="M150 230A60 60 0 0 1 210 170" />
        <path d="M320 230A60 60 0 0 1 380 170" />
        <path d="M400 230A60 60 0 0 1 460 170" />
      </g>
      <rect
        x="20"
        y="460"
        width="340"
        height="70"
        fill="#fff"
        stroke="#1a1c1e"
        strokeWidth="3"
        strokeDasharray="10 8"
      />
      <g textAnchor="middle" style={fuente}>
        <text x="105" y="128">
          Alcoba 2
        </text>
        <text x="275" y="128">
          Alcoba 3
        </text>
        <text x="400" y="118">
          Baño
        </text>
        <text x="400" y="138">
          principal
        </text>
        <text x="560" y="128">
          Alcoba principal
        </text>
        <text x="190" y="348">
          Sala-comedor
        </text>
        <text x="440" y="348">
          Cocina
        </text>
        <text x="600" y="288">
          Zona de ropas
        </text>
        <text x="600" y="398">
          Baño social
        </text>
        <text x="190" y="502">
          Balcón
        </text>
      </g>
      <g stroke="#6e747a" strokeWidth="2" fill="none">
        <path d="M20 545H360M20 538V552M360 538V552" />
      </g>
    </svg>
  )
}

function MiniPlano() {
  return (
    <svg viewBox="0 0 70 50" aria-hidden="true" className="h-9 w-[52px]">
      <rect
        x="3"
        y="3"
        width="64"
        height="44"
        fill="none"
        stroke="#1a1c1e"
        strokeWidth="2.5"
      />
      <path
        d="M3 24H67M24 3V24M44 3V24M40 24V47M54 24V47"
        stroke="#1a1c1e"
        strokeWidth="2"
        fill="none"
      />
    </svg>
  )
}

export function PlanViewer({
  project,
  typologies,
  start,
  onClose,
}: {
  project: string
  typologies: Typology[]
  start: number
  onClose: () => void
}) {
  const [i, setI] = useState(start)
  const n = typologies.length
  const ir = useCallback((d: number) => setI((x) => (x + d + n) % n), [n])
  const t = typologies[i]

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
      title={project}
      subtitle={`Plano · ${t.name} · ${t.area} m²`}
      onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <div role="group" aria-label="Tipologías" className="flex gap-2.5">
            {typologies.map((x, k) => (
              <button
                key={x.name}
                type="button"
                aria-label={`${x.name}${k === i ? ", seleccionada" : ""}`}
                aria-current={k === i ? "true" : undefined}
                onClick={() => setI(k)}
                className={cn(
                  "flex cursor-pointer flex-col items-center gap-0.5 rounded-lg border-2 border-transparent bg-white px-2.5 py-1.5 text-[#1a1c1e] opacity-70 hover:opacity-100",
                  k === i &&
                    "border-white opacity-100 shadow-[0_0_0_2px_#1a1c1e_inset]"
                )}
              >
                <MiniPlano />
                <b>{letra(x)}</b>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-lg">
            <span>{t.area} m²</span>
            <span>{t.beds} hab.</span>
            <span>{t.baths} baños</span>
            <b className="text-xl">Desde {formatCOP(t.price)}</b>
          </div>
        </div>
      }
    >
      <Flecha dir="izq" label="Tipología anterior" onClick={() => ir(-1)} />
      <div className="h-full max-w-[1000px] flex-1 rounded-xl bg-[#f8f9fa] p-4">
        <Plano t={t} />
      </div>
      <Flecha dir="der" label="Tipología siguiente" onClick={() => ir(1)} />
    </Viewer>
  )
}

/* ---------- Recorrido 360° ---------- */

const estancias = [
  { nombre: "Sala y comedor", tone: 1 },
  { nombre: "Cocina", tone: 3 },
  { nombre: "Alcoba principal", tone: 2 },
  { nombre: "Terraza", tone: 4 },
  { nombre: "Zona social", tone: 0 },
]

function TourViewer({
  project,
  onClose,
}: {
  project: string
  onClose: () => void
}) {
  const [e, setE] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [x, setX] = useState(0)
  const caja = useRef<HTMLDivElement>(null)
  const arrastre = useRef<{ x0: number; base: number } | null>(null)

  /* La imagen es más ancha que el visor: se gira moviéndola de lado a lado. */
  const ancho = 160 * zoom
  const limite = useCallback(() => {
    const w = caja.current?.clientWidth ?? 1000
    return Math.max(0, (w * ancho) / 100 - w)
  }, [ancho])
  const mover = useCallback(
    (nuevo: number) => setX(Math.min(0, Math.max(-limite(), nuevo))),
    [limite]
  )

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "ArrowLeft") mover(x + 160)
      if (ev.key === "ArrowRight") mover(x - 160)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [mover, x])

  function irA(k: number) {
    setE(k)
    setX(0)
    setZoom(1)
  }

  const boton360 =
    "flex size-11 cursor-pointer items-center justify-center rounded-lg bg-white text-[#2a2d30] hover:bg-[#f1f3f4]"
  const subtitulo = `Recorrido 360° · ${estancias[e].nombre}`

  return (
    <Viewer
      title={project}
      subtitle={subtitulo}
      onClose={onClose}
      footer={
        <div
          role="group"
          aria-label="Estancias"
          className="flex justify-center gap-2.5 overflow-x-auto pb-1"
        >
          {estancias.map((s, k) => (
            <button
              key={s.nombre}
              type="button"
              aria-label={`${s.nombre}${k === e ? ", seleccionada" : ""}`}
              aria-current={k === e ? "true" : undefined}
              onClick={() => irA(k)}
              className={cn(
                "relative h-[52px] w-[76px] shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 border-transparent opacity-70 hover:opacity-100",
                k === e && "border-white opacity-100"
              )}
            >
              <Photo tone={s.tone} label="" />
            </button>
          ))}
        </div>
      }
    >
      <div
        ref={caja}
        className="relative h-full w-full max-w-[1200px] cursor-grab touch-none overflow-hidden rounded-xl bg-[#1a1c1e] select-none active:cursor-grabbing"
        onPointerDown={(ev) => {
          arrastre.current = { x0: ev.clientX, base: x }
          ev.currentTarget.setPointerCapture(ev.pointerId)
        }}
        onPointerMove={(ev) => {
          if (arrastre.current)
            mover(arrastre.current.base + (ev.clientX - arrastre.current.x0))
        }}
        onPointerUp={() => (arrastre.current = null)}
        onPointerCancel={() => (arrastre.current = null)}
      >
        <div
          className="absolute inset-y-0 left-0 transition-[width] duration-200"
          style={{ width: `${ancho}%`, transform: `translateX(${x}px)` }}
        >
          <Photo
            tone={estancias[e].tone}
            label={`Recorrido 360° de ${estancias[e].nombre.toLowerCase()}`}
          />
        </div>

        <span className="pointer-events-none absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-sm font-semibold">
          <RotateCw aria-hidden className="size-4" />
          Arrastra para girar
        </span>

        {[
          { k: 1, left: "24%", top: "58%" },
          { k: 3, left: "74%", top: "46%" },
        ]
          .filter((h) => h.k !== e)
          .map((h) => (
            <button
              key={h.k}
              type="button"
              aria-label={`Ir a ${estancias[h.k].nombre.toLowerCase()}`}
              onPointerDown={(ev) => ev.stopPropagation()}
              onClick={() => irA(h.k)}
              className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-2 rounded-full bg-white py-1.5 pr-4 pl-1.5 text-sm font-bold text-[#1a1c1e] shadow-lg hover:bg-[#e4e7ea]"
              style={{ left: h.left, top: h.top }}
            >
              <i className="flex size-7 items-center justify-center rounded-full bg-[#1a1c1e] text-lg leading-none text-white not-italic">
                +
              </i>
              {estancias[h.k].nombre}
            </button>
          ))}

        <div
          className="absolute top-1/2 left-3 -translate-y-1/2"
          onPointerDown={(ev) => ev.stopPropagation()}
        >
          <Flecha
            dir="izq"
            label="Girar a la izquierda"
            onClick={() => mover(x + 200)}
          />
        </div>
        <div
          className="absolute top-1/2 right-3 -translate-y-1/2"
          onPointerDown={(ev) => ev.stopPropagation()}
        >
          <Flecha
            dir="der"
            label="Girar a la derecha"
            onClick={() => mover(x - 200)}
          />
        </div>

        <div
          className="absolute top-4 right-4 flex flex-col gap-2"
          onPointerDown={(ev) => ev.stopPropagation()}
        >
          {[
            {
              l: "Acercar",
              i: <Plus aria-hidden className="size-5" />,
              f: () => setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2))),
            },
            {
              l: "Alejar",
              i: <Minus aria-hidden className="size-5" />,
              f: () => {
                setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))
                setX(0)
              },
            },
          ].map((b) => (
            <button
              key={b.l}
              type="button"
              aria-label={b.l}
              onClick={b.f}
              className={boton360}
            >
              {b.i}
            </button>
          ))}
          <button
            type="button"
            aria-label="Pantalla completa"
            onClick={() => {
              caja.current?.requestFullscreen?.().catch(() => {})
            }}
            className={boton360}
          >
            <Maximize2 aria-hidden className="size-5" />
          </button>
        </div>
      </div>
    </Viewer>
  )
}

/** Botones "Ver plano" y "Ver recorrido" de una tipología; abren sus visores. */
export function TypologyActions({
  project,
  typologies,
  index,
}: {
  project: string
  typologies: Typology[]
  index: number
}) {
  const [visor, setVisor] = useState<"plano" | "recorrido" | null>(null)
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          size="sm"
          aria-haspopup="dialog"
          onClick={() => setVisor("plano")}
        >
          Ver plano
        </Button>
        <Button
          variant="ghost"
          size="sm"
          aria-haspopup="dialog"
          onClick={() => setVisor("recorrido")}
        >
          Ver recorrido
        </Button>
      </div>
      {visor === "plano" && (
        <PlanViewer
          project={project}
          typologies={typologies}
          start={index}
          onClose={() => setVisor(null)}
        />
      )}
      {visor === "recorrido" && (
        <TourViewer project={project} onClose={() => setVisor(null)} />
      )}
    </>
  )
}
