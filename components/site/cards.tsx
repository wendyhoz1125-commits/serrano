"use client"

import Link from "@/components/site/link"
import { MapPin } from "lucide-react"

import { Photo } from "@/components/photo"
import { Favorito } from "@/components/site/favorito"
import { FotosCard } from "@/components/site/fotos-card"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { formatCOP } from "@/lib/format"
import type { Project, Property } from "@/lib/data"
import { cn } from "@/lib/utils"

/** Datos separados por una línea fina: "4 hab. | 3 baños | 210 m²" */
export function Meta({
  items,
  className,
}: {
  items: string[]
  className?: string
}) {
  return (
    <div className={cn("flex flex-wrap text-sm font-medium", className)}>
      {items.map((t, i) => (
        <span
          key={t}
          className={cn("px-3", i === 0 ? "pl-0" : "border-l-2 border-border")}
        >
          {t}
        </span>
      ))}
    </div>
  )
}

const cardBase =
  "lift relative flex flex-col overflow-hidden rounded-xl border border-border bg-card"
const sinLineas = "[&>span]:border-l-0 [&>span]:pl-0"
const selectedRing = "border-primary shadow-[0_0_0_2px_var(--primary)]"

function Location({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute bottom-3.5 left-4 z-10 flex items-center gap-1.5 text-sm font-semibold text-white">
      <MapPin aria-hidden className="size-4" strokeWidth={2.2} />
      {children}
    </span>
  )
}

function Shade() {
  return (
    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-black/75" />
  )
}

/** Toda la tarjeta abre la ficha; corazón y flechas quedan por encima. El botón sigue siendo el acceso con teclado. */
function Cubre({ href }: { href: string }) {
  return (
    <Link
      href={href}
      aria-hidden
      tabIndex={-1}
      className="absolute inset-0 z-20"
    />
  )
}

/* ---------- Tarjetas (cuadrícula) ---------- */

export function PropertyCard({
  p,
  selected,
  imageHeight = 230,
  precioPrimero = false,
}: {
  p: Property
  selected?: boolean
  imageHeight?: number
  /** Portada: el precio encabeza la tarjeta y la ciudad va bajo el nombre. */
  precioPrimero?: boolean
}) {
  const precio = (
    <span
      className={cn(
        "text-[19px] leading-tight font-bold whitespace-nowrap",
        !precioPrimero && "mt-auto"
      )}
    >
      {formatCOP(p.price)}
    </span>
  )
  return (
    <article
      className={cn(cardBase, selected && selectedRing)}
      aria-current={selected ? "true" : undefined}
    >
      <div className="relative overflow-hidden" style={{ height: imageHeight }}>
        <FotosCard tone={p.tone} label={`Foto de ${p.name}`} />
        <Shade />
        <Favorito id={p.id} nombre={p.name} />
        <div className="absolute top-4 right-16 left-4 z-10 flex flex-wrap gap-2">
          <Badge variant={p.type === "Nuevo" ? "brand" : "secondary"}>
            {p.type}
          </Badge>
        </div>
        {!precioPrimero && <Location>{p.city}</Location>}
      </div>
      <div className="flex flex-1 flex-col gap-2 px-4 pt-4 pb-2 text-sm">
        {precioPrimero && precio}
        <h3 className="font-heading text-xl leading-tight font-semibold">
          {p.name}
        </h3>
        {precioPrimero && (
          <span className="text-muted-foreground">{p.city}</span>
        )}
        <Meta
          items={[`${p.beds} hab.`, `${p.baths} baños`, `${p.area} m²`]}
          className={sinLineas}
        />
        {selected && (
          <span className="font-bold">● Seleccionado en el mapa</span>
        )}
        {!precioPrimero && precio}
      </div>
      <div className="px-4 pt-2 pb-4">
        <Link
          href={`/ventas/${p.id}`}
          className={cn(buttonVariants({ variant: "outline" }), "w-full")}
        >
          Ver inmueble
        </Link>
      </div>
      <Cubre href={`/ventas/${p.id}`} />
    </article>
  )
}

export function ProjectCard({
  p,
  selected,
  imageHeight = 230,
}: {
  p: Project
  selected?: boolean
  imageHeight?: number
}) {
  return (
    <article
      className={cn(cardBase, selected && selectedRing)}
      aria-current={selected ? "true" : undefined}
    >
      <div className="relative overflow-hidden" style={{ height: imageHeight }}>
        <FotosCard tone={p.tone} label={`Render del proyecto ${p.name}`} />
        <Shade />
        <Favorito id={p.id} nombre={p.name} />
        <div className="absolute top-4 right-16 left-4 z-10 flex flex-wrap gap-2">
          <Badge variant="success">{p.stage}</Badge>
        </div>
        <Location>{p.city}</Location>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-4 pt-4 pb-2 text-sm">
        <h3 className="font-heading text-xl leading-tight font-semibold">
          {p.name}
        </h3>
        <span className="text-muted-foreground">{p.developer}</span>
        <Meta items={[p.areaRange, p.bedsRange]} className={sinLineas} />
        <span className="font-semibold">{p.delivery}</span>
        {selected && (
          <span className="font-bold">● Seleccionado en el mapa</span>
        )}
        <div className="mt-auto flex flex-col">
          <span className="text-muted-foreground">Desde</span>
          <span className="text-[19px] leading-tight font-bold whitespace-nowrap">
            {formatCOP(p.priceFrom)}
          </span>
        </div>
      </div>
      <div className="px-4 pt-2 pb-4">
        <Link
          href={`/proyectos/${p.id}`}
          className={cn(buttonVariants({ variant: "outline" }), "w-full")}
        >
          Ver proyecto
        </Link>
      </div>
      <Cubre href={`/proyectos/${p.id}`} />
    </article>
  )
}

/* ---------- Filas (vista en lista) ---------- */

function RowShell({
  tone,
  label,
  badges,
  selected,
  children,
}: {
  tone: number
  label: string
  badges: React.ReactNode
  selected?: boolean
  children: React.ReactNode
}) {
  return (
    <article
      className={cn(
        "lift flex flex-col overflow-hidden rounded-xl border border-border bg-card sm:flex-row",
        selected && selectedRing
      )}
      aria-current={selected ? "true" : undefined}
    >
      <div className="relative h-52 flex-none overflow-hidden sm:h-auto sm:w-[220px]">
        <Photo tone={tone} label={label} />
        <div className="absolute top-3.5 left-3.5 z-10 flex flex-col items-start gap-2">
          {badges}
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 px-5 py-4">
        {children}
      </div>
    </article>
  )
}

export function PropertyRow({
  p,
  selected,
}: {
  p: Property
  selected?: boolean
}) {
  return (
    <RowShell
      tone={p.tone}
      label={`Foto de ${p.name}`}
      selected={selected}
      badges={
        <>
          <Badge variant={p.type === "Nuevo" ? "brand" : "secondary"}>
            {p.type}
          </Badge>
        </>
      }
    >
      <h3 className="font-heading text-[19px] leading-tight font-semibold">
        {p.name}
      </h3>
      <span className="flex items-center gap-1.5 font-semibold text-muted-foreground">
        <MapPin aria-hidden className="size-4" strokeWidth={2.2} />
        {p.city}
      </span>
      <Meta items={[`${p.beds} hab.`, `${p.baths} baños`, `${p.area} m²`]} />
      {selected && (
        <span className="text-base font-bold">● Seleccionado en el mapa</span>
      )}
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5">
        <span className="text-[22px] leading-tight font-bold whitespace-nowrap">
          {formatCOP(p.price)}
        </span>
        <Link
          href={`/ventas/${p.id}`}
          className={buttonVariants({ variant: "outline" })}
        >
          Ver inmueble
        </Link>
      </div>
    </RowShell>
  )
}

export function ProjectRow({
  p,
  selected,
}: {
  p: Project
  selected?: boolean
}) {
  return (
    <RowShell
      tone={p.tone}
      label={`Render del proyecto ${p.name}`}
      selected={selected}
      badges={<Badge variant="success">{p.stage}</Badge>}
    >
      <h3 className="font-heading text-[19px] leading-tight font-semibold">
        {p.name}
      </h3>
      <span className="flex flex-wrap items-center gap-x-1.5 font-semibold text-muted-foreground">
        <MapPin aria-hidden className="size-4" strokeWidth={2.2} />
        {p.city} · {p.developer}
      </span>
      <Meta items={[p.areaRange, p.bedsRange, p.delivery]} />
      {selected && (
        <span className="text-base font-bold">● Seleccionado en el mapa</span>
      )}
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5">
        <span className="text-[22px] leading-tight font-bold whitespace-nowrap">
          Desde {formatCOP(p.priceFrom)}
        </span>
        <Link
          href={`/proyectos/${p.id}`}
          className={buttonVariants({ variant: "outline" })}
        >
          Ver proyecto
        </Link>
      </div>
    </RowShell>
  )
}
