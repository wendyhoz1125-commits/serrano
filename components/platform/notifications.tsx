"use client"

import Link from "@/components/site/link"
import {
  Bell,
  CalendarDays,
  Handshake,
  Landmark,
  Tag,
  type LucideIcon,
} from "lucide-react"
import { useMemo, useState, useSyncExternalStore } from "react"

import { PageHead } from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  categorias,
  CLAVE_LEIDAS,
  notificaciones as todas,
  type CategoriaNotificacion,
  type Notificacion,
} from "@/lib/notificaciones"
import { useTipoCliente } from "@/lib/session"
import { cn } from "@/lib/utils"

/* Qué notificaciones ya se leyeron: se guarda en el navegador (demo). */
const oyentes = new Set<() => void>()

function leer() {
  try {
    return localStorage.getItem(CLAVE_LEIDAS) ?? ""
  } catch {
    return ""
  }
}
function suscribir(f: () => void) {
  oyentes.add(f)
  window.addEventListener("storage", f)
  return () => {
    oyentes.delete(f)
    window.removeEventListener("storage", f)
  }
}
function marcar(ids: string[]) {
  const nuevas = Array.from(
    new Set([...leer().split(",").filter(Boolean), ...ids])
  )
  try {
    localStorage.setItem(CLAVE_LEIDAS, nuevas.join(","))
  } catch {
    /* sin almacenamiento: no se recuerda */
  }
  oyentes.forEach((f) => f())
}

function useLeidas() {
  const raw = useSyncExternalStore(suscribir, leer, () => "")
  return useMemo(() => new Set(raw.split(",").filter(Boolean)), [raw])
}

/** Las de la cuenta que tiene la sesión. */
function useNotificaciones() {
  const constructora = useTipoCliente() === "constructora"
  return todas.filter((n) => !!n.constructora === constructora)
}

/** Cuántas notificaciones siguen sin leer (para el número de la campana y del menú). */
export function useNoLeidas() {
  const notificaciones = useNotificaciones()
  const leidas = useLeidas()
  return notificaciones.filter((n) => n.nueva && !leidas.has(n.id)).length
}

const iconos: Record<CategoriaNotificacion, LucideIcon> = {
  visitas: CalendarDays,
  ofertas: Handshake,
  publicaciones: Tag,
  credito: Landmark,
}

function Fila({
  n,
  sinLeer,
  alAbrir,
}: {
  n: Notificacion
  sinLeer: boolean
  alAbrir: () => void
}) {
  const Icono = iconos[n.categoria]
  return (
    <li
      data-recorrido="aviso"
      className={cn(
        "relative flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-3 border-t border-border px-5 py-4 transition-[background-color,filter] first:border-t-0 hover:bg-muted active:brightness-95",
        sinLeer && "bg-accent hover:bg-accent hover:brightness-95"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-background",
          sinLeer && "border-primary bg-primary text-primary-foreground"
        )}
      >
        <Icono className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 basis-64 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3
            className={cn(
              "text-[17px]",
              sinLeer ? "font-bold" : "font-semibold"
            )}
          >
            <Link
              href={n.href}
              onClick={alAbrir}
              className="after:absolute after:inset-0"
            >
              {n.titulo}
            </Link>
          </h3>
          {sinLeer && <Badge variant="brand">Nueva</Badge>}
        </div>
        <p className="m-0">{n.detalle}</p>
        <span className="text-[14px] text-muted-foreground">
          {categorias[n.categoria]} · {n.cuando}
        </span>
      </div>
      <span
        aria-hidden
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "relative"
        )}
      >
        Ver
      </span>
    </li>
  )
}

/** Centro de notificaciones: todo lo que pasa con tus visitas, ofertas y publicaciones. */
export function NotificationCenter() {
  const notificaciones = useNotificaciones()
  const leidas = useLeidas()
  const [filtro, setFiltro] = useState<"todas" | "sinleer">("todas")
  const esNueva = (n: Notificacion) => !!n.nueva && !leidas.has(n.id)
  const sinLeer = notificaciones.filter(esNueva)
  const visibles = filtro === "sinleer" ? sinLeer : notificaciones
  const grupos = (["Hoy", "Ayer", "Antes"] as const)
    .map((g) => [g, visibles.filter((n) => n.grupo === g)] as const)
    .filter(([, l]) => l.length > 0)

  return (
    <div className="flex flex-col gap-6">
      <PageHead
        title="Notificaciones"
        subtitle="Lo que pasa con tus visitas, ofertas y publicaciones."
        actions={
          <Button
            variant="outline"
            disabled={sinLeer.length === 0}
            onClick={() => marcar(notificaciones.map((n) => n.id))}
          >
            Marcar todo como leído
          </Button>
        }
      />

      <div
        role="radiogroup"
        aria-label="Qué ver"
        className="inline-flex max-w-full flex-wrap self-start rounded-[10px] border border-border bg-background p-1"
      >
        {(
          [
            ["todas", `Todas (${notificaciones.length})`],
            ["sinleer", `Sin leer (${sinLeer.length})`],
          ] as const
        ).map(([v, l]) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={filtro === v}
            onClick={() => setFiltro(v)}
            className={cn(
              "cursor-pointer rounded-[7px] px-[18px] py-2 font-semibold whitespace-nowrap text-muted-foreground hover:bg-accent hover:text-primary",
              filtro === v &&
                "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
            )}
          >
            {l}
          </button>
        ))}
      </div>

      {grupos.length === 0 ? (
        <Card className="items-center gap-2 px-8 py-10 text-center">
          <Bell aria-hidden className="size-8" />
          <b className="text-lg">No tienes notificaciones sin leer</b>
          <span className="text-muted-foreground">
            Cuando pase algo nuevo con tus visitas u ofertas, lo ves aquí.
          </span>
        </Card>
      ) : (
        grupos.map(([grupo, lista]) => (
          <section
            key={grupo}
            aria-label={grupo}
            className="flex flex-col gap-3"
          >
            <h2 className="text-[20px]">{grupo}</h2>
            <Card className="gap-0 overflow-hidden p-0">
              <ul className="m-0 flex list-none flex-col p-0">
                {lista.map((n) => (
                  <Fila
                    key={n.id}
                    n={n}
                    sinLeer={esNueva(n)}
                    alAbrir={() => marcar([n.id])}
                  />
                ))}
              </ul>
            </Card>
          </section>
        ))
      )}
    </div>
  )
}
