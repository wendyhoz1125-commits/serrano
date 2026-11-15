import Link from "@/components/site/link"

import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/* Datos de demostración: vendrán de los inmuebles de la persona. */
const PASOS = [
  { n: 1, t: "Fotos", color: "var(--foreground)" },
  { n: 2, t: "Documentos", color: "var(--muted-foreground)" },
  { n: 3, t: "Paz y salvo", color: "color-mix(in srgb, var(--foreground) 20%, transparent)" },
]
const INMUEBLES = [
  { nombre: "Casa Lagos del Cacique", paso: 2 },
  { nombre: "Apto Cabecera", paso: 1 },
  { nombre: "Casa Ruitoque", paso: 3 },
  { nombre: "Lote Piedecuesta", paso: 2 },
]

export function PreparaInmuebles() {
  const total = INMUEBLES.length
  const cuenta = PASOS.map((p) => INMUEBLES.filter((i) => i.paso === p.n).length)
  const inicios = cuenta.map((_, i) => (cuenta.slice(0, i).reduce((a, b) => a + b, 0) / total) * 100)
  return (
    <Card className="gap-4">
      <h3 className="text-2xl">Prepara tus inmuebles</h3>
      <div className="flex items-center gap-4">
        <svg
          width="112"
          height="112"
          viewBox="0 0 112 112"
          role="img"
          aria-label={`${total} inmuebles: ${PASOS.map((p, i) => `${cuenta[i]} en el paso ${p.n}`).join(", ")}`}
          className="shrink-0"
        >
          {PASOS.map((p, i) => {
            const largo = (cuenta[i] / total) * 100
            const inicio = inicios[i]
            if (!largo) return null
            return (
              <circle
                key={p.n}
                cx="56"
                cy="56"
                r="45"
                fill="none"
                stroke={p.color}
                strokeWidth="14"
                pathLength={100}
                strokeDasharray={`${largo} ${100 - largo}`}
                strokeDashoffset={-inicio}
                transform="rotate(-90 56 56)"
              />
            )
          })}
          <text x="56" y="58" textAnchor="middle" fontSize="26" fontWeight="700" fill="var(--foreground)">
            {total}
          </text>
          <text x="56" y="74" textAnchor="middle" fontSize="11" fill="var(--muted-foreground)">
            inmuebles
          </text>
        </svg>
        <ul className="flex flex-1 flex-col">
          {PASOS.map((p, i) => (
            <li key={p.n} className="flex items-center gap-2 py-1">
              <i aria-hidden className="size-2.5 flex-none rounded-sm" style={{ background: p.color }} />
              <span>
                Paso {p.n} · {p.t}
              </span>
              <b className="ml-auto">{cuenta[i]}</b>
            </li>
          ))}
        </ul>
      </div>
      <ul className="flex flex-col">
        {INMUEBLES.map((i) => (
          <li
            key={i.nombre}
            className="flex items-center justify-between gap-3 border-t border-border py-2.5"
          >
            {i.nombre}
            <span className="text-muted-foreground">Paso {i.paso}</span>
          </li>
        ))}
      </ul>
      <Link
        href="/plataforma/vender"
        className={cn(buttonVariants({ variant: "outline" }), "mt-auto w-full")}
      >
        Ver la lista completa
      </Link>
    </Card>
  )
}
