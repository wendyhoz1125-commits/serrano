import Link, { SoloSitio } from "@/components/site/link"
import { Check, ChevronDown, LayoutGrid, List } from "lucide-react"

import {
  ProjectCard,
  ProjectRow,
  PropertyCard,
  PropertyRow,
} from "@/components/site/cards"
import { AccountBand, Container } from "@/components/site/blocks"
import { FiltersSheet } from "@/components/site/filters-sheet"
import { MapPanel, type MapPin } from "@/components/site/map-panel"
import { Button, buttonVariants } from "@/components/ui/button"
import { formatCOP, formatMillions } from "@/lib/format"
import { projects, properties, type Stage } from "@/lib/data"
import { cn } from "@/lib/utils"

export type ListingProps = {
  kind: "ventas" | "proyectos"
  view: "cuadricula" | "lista"
  /** Filtro rápido por la URL: tipo (nuevo|usado) en ventas, etapa en proyectos. */
  filter?: string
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
    ["area-desc", "Mayor área"],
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
  view,
  filter,
  orden,
  enPlataforma = false,
}: ListingProps) {
  const isProjects = kind === "proyectos"
  const base = `${enPlataforma ? "/plataforma" : ""}${isProjects ? "/proyectos" : "/ventas"}`
  const sortKey = orden ?? "recientes"
  const href = (opts: { vista?: string; filtro?: string; orden?: string }) => {
    const q = new URLSearchParams()
    const vista = opts.vista ?? view
    if (vista === "lista") q.set("vista", "lista")
    const f = opts.filtro ?? filter
    if (f) q.set(isProjects ? "etapa" : "tipo", f)
    const o = opts.orden ?? orden
    if (o && o !== "recientes") q.set("orden", o)
    const s = q.toString()
    return s ? `${base}?${s}` : base
  }

  const items = isProjects
    ? projects
        .filter((p) => !filter || p.stage === filter)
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
        .filter((p) => !filter || p.type.toLowerCase() === filter)
        .sort((a, b) =>
          sortKey === "precio-asc"
            ? a.price - b.price
            : sortKey === "precio-desc"
              ? b.price - a.price
              : sortKey === "area-desc"
                ? b.area - a.area
                : 0
        )
  const sorts = sortOptions[isProjects ? "proyectos" : "inmuebles"]
  const sortLabel = sorts.find(([v]) => v === sortKey)?.[1] ?? sorts[0][1]
  const total = items.length

  const pins: MapPin[] = isProjects
    ? projects.map((p, i) => ({
        label: formatMillions(p.priceFrom),
        left: p.mapPin.left,
        top: p.mapPin.top,
        href: `/proyectos/${p.id}`,
        selected: i === 0,
      }))
    : properties.map((p, i) => ({
        label: formatMillions(p.price),
        left: [28, 66, 42, 80, 22, 58][i % 6],
        top: [50, 24, 34, 44, 68, 72][i % 6],
        href: `/ventas/${p.id}`,
        selected: i === 0,
      }))

  const first = isProjects ? projects[0] : properties[0]
  const popup = isProjects
    ? {
        href: `/proyectos/${projects[0].id}`,
        tone: projects[0].tone,
        name: projects[0].name,
        location: projects[0].city,
        data: `${projects[0].areaRange} · ${projects[0].bedsRange}`,
        price: formatCOP(projects[0].priceFrom),
      }
    : {
        href: `/ventas/${properties[0].id}`,
        tone: properties[0].tone,
        name: properties[0].name,
        location: properties[0].city,
        data: `${properties[0].beds} hab. · ${properties[0].baths} baños · ${properties[0].area} m²`,
        price: formatCOP(properties[0].price),
      }
  void first

  const rapidos: readonly (readonly [string, string])[] = isProjects
    ? [
        ["", "Todas"],
        ["Sobre planos", "Sobre planos"],
        ["En construcción", "En construcción"],
        ["Entrega inmediata", "Entrega inmediata"],
      ]
    : [
        ["", "Todos"],
        ["nuevo", "Nuevos"],
        ["usado", "Usados"],
      ]

  const vistas = (
    <>
      {(
        [
          ["cuadricula", "Vista en cuadrícula", LayoutGrid],
          ["lista", "Vista en lista", List],
        ] as const
      ).map(([v, etiqueta, Icono]) => (
        <Link
          key={v}
          href={href({ vista: v })}
          aria-label={etiqueta}
          aria-current={view === v ? "true" : undefined}
          className={cn(
            buttonVariants({
              variant: view === v ? "default" : "outline",
              size: "icon",
            }),
            "size-11 max-sm:hidden"
          )}
        >
          <Icono aria-hidden className="size-[22px]" />
        </Link>
      ))}
    </>
  )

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

  return (
    <Container className="flex flex-col gap-10 pt-6 pb-18">
      <div className={enPlataforma ? "@container" : undefined}>
        <div
          className={
            enPlataforma
              ? "grid items-start gap-6 @min-[1000px]:grid-cols-[minmax(0,1fr)_360px]"
              : "grid items-start gap-6 min-[1101px]:grid-cols-[minmax(0,1fr)_400px]"
          }
        >
          <section
            aria-label="Resultados"
            className="flex min-w-0 flex-col gap-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
              {enPlataforma ? (
                <div>
                  <h1 className="text-[clamp(26px,3.1vw,34px)] leading-tight">
                    {isProjects ? "Buscar proyectos" : "Buscar inmuebles"}
                  </h1>
                  <p className="mt-1.5 text-lg">
                    {isProjects
                      ? "Proyectos de constructoras: sobre planos, en construcción y de entrega inmediata."
                      : "Encuentra casas, apartamentos, lotes y locales en venta. Agenda tu visita desde aquí."}
                  </p>
                </div>
              ) : (
                <h1 className="text-[clamp(28px,3.6vw,36px)]">
                  {isProjects ? "Proyectos" : "Ventas"}
                </h1>
              )}
              <div className="flex items-center gap-2.5">
                {!enPlataforma && vistas}
                {!enPlataforma && ordenar}
              </div>
            </div>

            <h2 className="sr-only">Resultados</h2>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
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
              {enPlataforma && (
                <div className="flex items-center gap-2.5">
                  {vistas}
                  {ordenar}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <FiltersSheet
                kind={kind === "ventas" ? "inmuebles" : "proyectos"}
                total={total}
              />
              {enPlataforma && (
                <div
                  role="group"
                  aria-label={isProjects ? "Etapa del proyecto" : "Tipo de inmueble"}
                  className="flex flex-wrap gap-2"
                >
                  {rapidos.map(([v, l]) => (
                    <Link
                      key={l}
                      href={href({ filtro: v })}
                      aria-current={(filter ?? "") === v ? "true" : undefined}
                      className={cn(
                        buttonVariants({
                          variant: (filter ?? "") === v ? "default" : "outline",
                          size: "sm",
                        })
                      )}
                    >
                      {l}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {view === "lista" ? (
              <div className="flex flex-col gap-5">
                {isProjects
                  ? (items as typeof projects).map((p, i) => (
                      <ProjectRow key={p.id} p={p} selected={i === 0} />
                    ))
                  : (items as typeof properties).map((p, i) => (
                      <PropertyRow key={p.id} p={p} selected={i === 0} />
                    ))}
              </div>
            ) : (
              <div
                className={
                  enPlataforma
                    ? "grid gap-6 @min-[620px]:grid-cols-2 @min-[900px]:grid-cols-3 @min-[1000px]:grid-cols-2"
                    : "grid gap-6 min-[641px]:grid-cols-2 min-[901px]:grid-cols-3 min-[1101px]:grid-cols-2 min-[1281px]:grid-cols-3"
                }
              >
                {isProjects
                  ? (items as typeof projects).map((p, i) => (
                      <ProjectCard
                        key={p.id}
                        p={p}
                        selected={i === 0}
                        imageHeight={230}
                        agendar={enPlataforma}
                      />
                    ))
                  : (items as typeof properties).map((p, i) => (
                      <PropertyCard
                        key={p.id}
                        p={p}
                        selected={i === 0}
                        imageHeight={230}
                        agendar={enPlataforma}
                      />
                    ))}
              </div>
            )}

            <nav
              aria-label="Paginación"
              className="flex flex-wrap justify-end gap-3"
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
          </section>

          <MapPanel
            title={isProjects ? "Mapa de proyectos" : "Mapa de inmuebles"}
            pins={pins}
            popup={popup}
          />
        </div>
      </div>
      <AccountBand />
    </Container>
  )
}
