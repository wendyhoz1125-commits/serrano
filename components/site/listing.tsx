import Link, { SoloSitio } from "@/components/site/link"
import { Check, ChevronDown } from "lucide-react"

import { ProjectCard, PropertyCard } from "@/components/site/cards"
import { AccountBand, Container } from "@/components/site/blocks"
import { Chip, FilterBar, FiltrosActivos } from "@/components/site/filter-bar"
import { FiltersSheet } from "@/components/site/filters-sheet"
import { ProyectoChips } from "@/components/site/proyecto-chips"
import {
  ListingSplit,
  VistaCards,
  VistaToggle,
} from "@/components/site/listing-split"
import { MapPanel, type MapPin } from "@/components/site/map-panel"
import { Button, buttonVariants } from "@/components/ui/button"
import { formatCOP, formatMillions } from "@/lib/format"
import { projects, properties, type Stage } from "@/lib/data"
import {
  cumple,
  escribirFiltros,
  normaliza,
  sinFiltros,
  type Filtros,
} from "@/lib/filtros"
import { cn } from "@/lib/utils"

export type ListingProps = {
  kind: "ventas" | "proyectos"
  /** Filtro rápido por la URL: tipo (nuevo|usado) en ventas, etapa en proyectos. */
  filter?: string
  /** Filtros de la URL (barra de ventas y buscador de la portada). */
  filtros?: Filtros
  /** Orden elegido en la URL (?orden=). */
  orden?: string
  /** Dentro de la plataforma el ancho útil lo da el contenido (hay menú lateral), no la ventana. */
  enPlataforma?: boolean
}

const sortOptions = {
  inmuebles: [
    ["recientes", "Más recientes"],
    ["precio-asc", "Precio: menor a mayor"],
    ["precio-desc", "Precio: mayor a menor"],
    ["popularidad", "Popularidad"],
  ],
  proyectos: [
    ["recientes", "Más recientes"],
    ["precio-asc", "Precio: menor a mayor"],
    ["precio-desc", "Precio: mayor a menor"],
    ["entrega", "Entrega más próxima"],
  ],
} as const

const stageRank: Record<Stage, number> = {
  "Entrega inmediata": 0,
  "En construcción": 1,
  "Sobre planos": 2,
}

export function Listing({
  kind,
  filter,
  filtros = sinFiltros,
  orden,
  enPlataforma = false,
}: ListingProps) {
  const isProjects = kind === "proyectos"
  const base = `${enPlataforma ? "/plataforma" : ""}${isProjects ? "/proyectos" : "/ventas"}`
  const sortKey = orden ?? "recientes"
  const href = (opts: { filtro?: string; orden?: string }) => {
    const q = escribirFiltros(filtros)
    const f = opts.filtro ?? filter
    if (f) q.set(isProjects ? "etapa" : "tipo", f)
    const o = opts.orden ?? orden
    if (o && o !== "recientes") q.set("orden", o)
    const s = q.toString()
    return s ? `${base}?${s}` : base
  }

  const items = isProjects
    ? projects
        .filter(
          (p) =>
            (!filter || p.stage === filter) &&
            (!filtros.zona ||
              normaliza(`${p.name} ${p.city} ${p.address}`).includes(
                normaliza(filtros.zona)
              ))
        )
        .sort((a, b) =>
          sortKey === "precio-asc"
            ? a.priceFrom - b.priceFrom
            : sortKey === "precio-desc"
              ? b.priceFrom - a.priceFrom
              : sortKey === "entrega"
                ? stageRank[a.stage] - stageRank[b.stage]
                : 0
        )
    : properties
        .filter(
          (p) =>
            (!filter || p.type.toLowerCase() === filter) && cumple(p, filtros)
        )
        .sort((a, b) =>
          sortKey === "precio-asc"
            ? a.price - b.price
            : sortKey === "precio-desc"
              ? b.price - a.price
              : /* Los de contrato con exclusividad salen de primero. */
                Number(!!b.featured) - Number(!!a.featured)
        )
  const sorts = sortOptions[isProjects ? "proyectos" : "inmuebles"]
  const sortLabel = sorts.find(([v]) => v === sortKey)?.[1] ?? sorts[0][1]
  const total = items.length

  const pins: MapPin[] = isProjects
    ? (items as typeof projects).map((p, i) => ({
        label: formatMillions(p.priceFrom),
        left: p.mapPin.left,
        top: p.mapPin.top,
        href: `/proyectos/${p.id}`,
        selected: i === 0,
      }))
    : (items as typeof properties).map((p, i) => ({
        label: formatMillions(p.price),
        left: [28, 66, 42, 80, 22, 58, 62][i % 7],
        top: [50, 24, 34, 44, 68, 72, 55][i % 7],
        href: `/ventas/${p.id}`,
        selected: i === 0,
      }))

  const primero = items[0]
  const popup = !primero
    ? undefined
    : "priceFrom" in primero
      ? {
          href: `/proyectos/${primero.id}`,
          tone: primero.tone,
          name: primero.name,
          location: primero.city,
          data: `${primero.areaRange} · ${primero.bedsRange}`,
          price: formatCOP(primero.priceFrom),
        }
      : {
          href: `/ventas/${primero.id}`,
          tone: primero.tone,
          name: primero.name,
          location: primero.city,
          data: `${primero.beds} hab. · ${primero.baths} baños · ${primero.area} m²`,
          price: formatCOP(primero.price),
        }

  const ordenar = (
    <details data-autoclose className="group/ord relative">
      <summary
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "cursor-pointer list-none group-open/ord:border-primary marker:hidden [&::-webkit-details-marker]:hidden"
        )}
      >
        Ordenar: {sortLabel}
        <ChevronDown aria-hidden className="size-4" />
      </summary>
      <div
        role="group"
        aria-label="Ordenar por"
        className="absolute top-full right-0 z-40 mt-2 flex min-w-60 flex-col gap-0.5 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10"
      >
        {sorts.map(([v, l]) => (
          <Link
            key={v}
            href={href({ orden: v })}
            aria-current={sortKey === v ? "true" : undefined}
            className={cn(
              "flex min-h-8 items-center justify-between gap-3 rounded-md px-2 text-sm hover:bg-accent",
              sortKey === v && "bg-accent font-bold"
            )}
          >
            {l}
            {sortKey === v && (
              <Check aria-hidden className="size-4" strokeWidth={3} />
            )}
          </Link>
        ))}
      </div>
    </details>
  )

  const encontrados = (
    <p className="text-lg">
      <b>
        {total} {isProjects ? "proyectos" : "inmuebles"}
      </b>{" "}
      encontrados.
      <SoloSitio>
        {" "}
        {isProjects
          ? "Para agendar una visita o negociar, inicia sesión."
          : "Para agendar o negociar, inicia sesión."}
      </SoloSitio>
    </p>
  )
  const filtrosYVista = (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <FiltersSheet
        kind={kind === "ventas" ? "inmuebles" : "proyectos"}
        total={total}
      />
      <VistaToggle />
    </div>
  )

  /* Dentro de la plataforma: título con explicación y filtros en el panel lateral. */
  const cabeceraPlataforma = (
    <>
      <div className="mb-2">
        <h1 className="text-[clamp(26px,3.1vw,34px)] leading-tight">
          {isProjects ? "Buscar proyectos" : "Buscar inmuebles"}
        </h1>
        <p className="mt-1.5 text-lg">
          {isProjects
            ? "Proyectos de constructoras: sobre planos, en construcción y de entrega inmediata."
            : "Encuentra casas, apartamentos, lotes y locales en venta. Agenda tu visita desde aquí."}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        {encontrados}
        {ordenar}
      </div>
      {filtrosYVista}
    </>
  )

  const cabeceraProyectos = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h1 className="text-[clamp(28px,3.6vw,36px)]">Proyectos</h1>
        {ordenar}
      </div>
      {encontrados}
      {filtrosYVista}
      <div role="group" aria-label="Etapa" className="flex flex-wrap gap-2">
        {["", ...Object.keys(stageRank).reverse()].map((etapa) => (
          <Link
            key={etapa}
            href={href({ filtro: etapa })}
            aria-current={(filter ?? "") === etapa ? "true" : undefined}
            className={buttonVariants({
              variant: (filter ?? "") === etapa ? "default" : "outline",
            })}
          >
            {etapa || "Todas"}
          </Link>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {filtros.zona ? (
          <Chip
            label={filtros.zona}
            href={filter ? `${base}?etapa=${filter}` : base}
          />
        ) : (
          <ProyectoChips />
        )}
      </div>
    </>
  )

  const cabeceraVentas = (
    <>
      <nav aria-label="Ruta" className="text-sm text-muted-foreground">
        <Link href="/" className="underline-offset-4 hover:underline">
          Inicio
        </Link>{" "}
        › <span aria-current="page">Usados</span>
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h1 className="font-sans text-[19px]">Inmuebles en venta</h1>
          <p className="text-sm text-muted-foreground">
            <b className="text-foreground">{total}</b>{" "}
            {total === 1 ? "resultado" : "resultados"}
          </p>
        </div>
        {ordenar}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <FilterBar
          key={escribirFiltros(filtros).toString()}
          inicial={filtros}
          base={base}
          tipo={filter}
        />
        <VistaToggle />
      </div>
      <FiltrosActivos filtros={filtros} base={base} tipo={filter} />
    </>
  )

  return (
    <Container className="flex flex-col gap-10 pt-6 pb-18">
      <div className={enPlataforma ? "@container" : undefined}>
        <ListingSplit
          enPlataforma={enPlataforma}
          cabecera={
            enPlataforma
              ? undefined
              : isProjects
                ? cabeceraProyectos
                : cabeceraVentas
          }
          cabeceraAncha={!isProjects}
          resultados={
            <section
              aria-label="Resultados"
              className="flex min-w-0 flex-col gap-5"
            >
              {enPlataforma && cabeceraPlataforma}
              <h2 className="sr-only">Resultados</h2>
              {total === 0 && (
                <div className="flex flex-col items-start gap-3 rounded-xl border border-border p-6">
                  <p>
                    No encontramos {isProjects ? "proyectos" : "inmuebles"} con
                    esos filtros.
                  </p>
                  <Link
                    href={base}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Limpiar filtros
                  </Link>
                </div>
              )}

              <VistaCards>
                <div
                  className={
                    enPlataforma
                      ? "grid gap-6 @min-[620px]:grid-cols-2"
                      : "grid gap-6 min-[641px]:grid-cols-2"
                  }
                >
                  {isProjects
                    ? (items as typeof projects).map((p, i) => (
                        <ProjectCard
                          key={p.id}
                          p={p}
                          selected={i === 0}
                          imageHeight={230}
                        />
                      ))
                    : (items as typeof properties).map((p, i) => (
                        <PropertyCard
                          key={p.id}
                          p={p}
                          selected={i === 0}
                          imageHeight={230}
                        />
                      ))}
                </div>

                <nav
                  aria-label="Paginación"
                  className={cn(
                    "flex flex-wrap gap-3",
                    enPlataforma ? "justify-end" : "justify-center"
                  )}
                >
                  <Button variant="outline" size="sm" disabled>
                    ← Anterior
                  </Button>
                  <Button size="sm" aria-current="page">
                    1
                  </Button>
                  <Button variant="outline" size="sm">
                    2
                  </Button>
                  {enPlataforma && (
                    <Button variant="outline" size="sm">
                      3
                    </Button>
                  )}
                  <Button variant="outline" size="sm">
                    Siguiente →
                  </Button>
                </nav>
              </VistaCards>
            </section>
          }
          mapa={
            <MapPanel
              title={isProjects ? "Mapa de proyectos" : "Mapa de inmuebles"}
              pins={pins}
              popup={popup}
            />
          }
        />
      </div>
      {isProjects && <AccountBand />}
    </Container>
  )
}
