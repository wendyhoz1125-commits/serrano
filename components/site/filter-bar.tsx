"use client"

import Link from "@/components/site/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ChevronDown, X } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { projects, properties } from "@/lib/data"
import {
  aniosEntrega,
  AREA,
  caracteristicas,
  constructoras,
  cumple,
  cumpleProyecto,
  escribirFiltros,
  etapas,
  PRECIO,
  sinFiltros,
  tiposInmueble,
  zonasComunes,
  type Filtros,
} from "@/lib/filtros"
import { cn } from "@/lib/utils"

const boton = buttonVariants({ variant: "outline", size: "lg" })

/** Etiqueta de un filtro activo: al pulsarla se quita. */
export function Chip({
  label,
  href,
  onClick,
}: {
  label: string
  href?: string
  onClick?: () => void
}) {
  const clase =
    "inline-flex min-h-7 cursor-pointer items-center gap-1.5 rounded-4xl bg-accent px-3 text-xs font-semibold text-foreground hover:bg-muted"
  const contenido = (
    <>
      {label}
      <X aria-hidden className="size-3.5" />
    </>
  )
  return href ? (
    <Link href={href} aria-label={`Quitar filtro ${label}`} className={clase}>
      {contenido}
    </Link>
  ) : (
    <button
      type="button"
      aria-label={`Quitar filtro ${label}`}
      onClick={onClick}
      className={clase}
    >
      {contenido}
    </button>
  )
}

/** Si la lista se sale por la derecha del contenido, la corre a la izquierda lo justo. */
function acomoda(d: HTMLDetailsElement) {
  const lista = d.lastElementChild as HTMLElement
  const limite = d.closest("form")?.parentElement
  if (!d.open || !limite) return
  lista.style.marginLeft = ""
  const sobra =
    lista.getBoundingClientRect().right - limite.getBoundingClientRect().right
  if (sobra > 0) lista.style.marginLeft = `${-sobra}px`
}

function Desplegable({
  label,
  activos = 0,
  ancho,
  children,
}: {
  label: string
  activos?: number
  ancho?: boolean
  children: React.ReactNode
}) {
  return (
    <details
      name="filtro"
      data-autoclose
      onToggle={(e) => acomoda(e.currentTarget)}
      className="group/f min-[1101px]:relative"
    >
      <summary
        className={cn(
          boton,
          "cursor-pointer list-none group-open/f:border-primary marker:hidden [&::-webkit-details-marker]:hidden"
        )}
      >
        {label}
        {activos > 0 && (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs leading-none font-semibold text-primary-foreground">
            {activos}
          </span>
        )}
        <ChevronDown aria-hidden className="size-4 group-open/f:rotate-180" />
      </summary>
      <div
        role="group"
        aria-label={label}
        className={cn(
          "absolute top-full left-0 z-40 mt-2 flex max-w-full flex-col gap-3 rounded-lg bg-popover p-3 text-popover-foreground shadow-md ring-1 ring-foreground/10 min-[1101px]:max-w-none",
          ancho ? "w-[440px]" : "w-72"
        )}
      >
        {children}
      </div>
    </details>
  )
}

/** Opciones de una sola elección en forma de botones. */
function Opciones({
  name,
  valor,
  opciones,
  onChange,
  enColumna,
}: {
  name: string
  valor: string
  opciones: [string, string][]
  onChange: (v: string) => void
  enColumna?: boolean
}) {
  return (
    <div className={cn("flex gap-1.5", enColumna ? "flex-col" : "flex-wrap")}>
      {opciones.map(([v, l]) => (
        <label
          key={l}
          className="flex min-h-8 min-w-10 cursor-pointer items-center justify-center rounded-lg border border-border px-3 text-sm font-semibold hover:border-input has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-3 has-focus-visible:outline-ring"
        >
          <input
            type="radio"
            name={name}
            checked={valor === v}
            onChange={() => onChange(v)}
            className="sr-only"
          />
          {l}
        </label>
      ))}
    </div>
  )
}

function Rango({
  nombre,
  limites,
  valor,
  formato,
  onChange,
}: {
  nombre: string
  limites: { min: number; max: number; step: number }
  valor: [number, number]
  formato: (n: number) => string
  onChange: (v: [number, number]) => void
}) {
  return (
    <>
      <p className="flex justify-between gap-3 text-sm font-semibold">
        <span>Mínimo: {formato(valor[0])}</span>
        <span>Máximo: {formato(valor[1])}</span>
      </p>
      <Slider
        min={limites.min}
        max={limites.max}
        step={limites.step}
        value={valor}
        onValueChange={(v) => onChange(v as [number, number])}
        aria-label={nombre}
      />
    </>
  )
}

/** Lista con «Cualquiera» de primero. */
const conCualquiera = (
  lista: string[],
  todas = "Cualquiera"
): [string, string][] => [
  ["", todas],
  ...lista.map((x): [string, string] => [x, x]),
]

export const precioM = (n: number) =>
  `$ ${n.toLocaleString("es-CO", { useGrouping: "always" })} M`

/** Barra de filtros de usados y de proyectos: la misma, con las opciones de cada uno. Se aplica al pulsar "Ver N". */
export function FilterBar({
  inicial,
  base,
  tipo,
  proyectos = false,
}: {
  inicial: Filtros
  base: string
  tipo?: string
  proyectos?: boolean
}) {
  const router = useRouter()
  const [f, setF] = useState(inicial)
  const cambia = (c: Partial<Filtros>) => setF((x) => ({ ...x, ...c }))
  const total = proyectos
    ? projects.filter((p) => cumpleProyecto(p, f)).length
    : properties.filter(
        (p) => (!tipo || p.type.toLowerCase() === tipo) && cumple(p, f)
      ).length

  const ir = (x: Filtros) => {
    const q = new URLSearchParams()
    if (tipo) q.set("tipo", tipo)
    const s = escribirFiltros(x, q).toString()
    router.push(s ? `${base}?${s}` : base)
  }

  return (
    <form
      role="search"
      aria-label={proyectos ? "Filtrar proyectos" : "Filtrar inmuebles"}
      onSubmit={(e) => {
        e.preventDefault()
        e.currentTarget
          .querySelectorAll("details[open]")
          .forEach((d) => d.removeAttribute("open"))
        ir(f)
      }}
      className="relative flex flex-wrap items-center gap-2"
    >
      <div
        role="group"
        aria-label="Tipo de inmueble"
        className="flex h-9 gap-0.5 rounded-lg border border-border p-0.5"
      >
        {(
          [
            ["Nuevos", "/proyectos", proyectos || tipo === "nuevo"],
            ["Usados", "/ventas", !proyectos && tipo !== "nuevo"],
          ] as const
        ).map(([l, href, actual]) => (
          <Link
            key={l}
            href={href}
            aria-current={actual ? "true" : undefined}
            className="flex items-center rounded-md px-3 text-sm font-semibold hover:bg-accent aria-[current]:bg-primary aria-[current]:text-primary-foreground"
          >
            {l}
          </Link>
        ))}
      </div>

      <Desplegable label="Ubicación" activos={f.zona ? 1 : 0}>
        <Input
          aria-label="Ubicación"
          placeholder={proyectos ? "Ej. Bucaramanga" : "Ej. Floridablanca"}
          value={f.zona}
          onChange={(e) => cambia({ zona: e.target.value })}
        />
      </Desplegable>

      {proyectos ? (
        <Desplegable label="Etapa" activos={f.etapa ? 1 : 0}>
          <Opciones
            name="etapa"
            enColumna
            valor={f.etapa}
            onChange={(etapa) => cambia({ etapa })}
            opciones={conCualquiera(etapas)}
          />
        </Desplegable>
      ) : (
        <Desplegable label="Tipo" activos={f.inmueble ? 1 : 0}>
          <Opciones
            name="inmueble"
            enColumna
            valor={f.inmueble}
            onChange={(inmueble) => cambia({ inmueble })}
            opciones={conCualquiera(tiposInmueble)}
          />
        </Desplegable>
      )}

      <Desplegable
        label="Precio"
        activos={f.desde > PRECIO.min || f.hasta < PRECIO.max ? 1 : 0}
      >
        <Rango
          nombre="Precio"
          limites={PRECIO}
          valor={[f.desde, f.hasta]}
          formato={precioM}
          onChange={([desde, hasta]) => cambia({ desde, hasta })}
        />
      </Desplegable>

      <Desplegable label="Habitaciones" activos={f.hab ? 1 : 0}>
        <Opciones
          name="hab"
          valor={f.hab}
          onChange={(hab) => cambia({ hab })}
          opciones={conCualquiera(
            proyectos ? ["1", "2", "3+"] : ["1", "2", "3", "4+"],
            "Todas"
          )}
        />
      </Desplegable>

      {!proyectos && (
        <Desplegable label="Baños" activos={f.banos ? 1 : 0}>
          <Opciones
            name="banos"
            valor={f.banos}
            onChange={(banos) => cambia({ banos })}
            opciones={conCualquiera(["1", "2", "3+"], "Todos")}
          />
        </Desplegable>
      )}

      <Desplegable
        label="Área"
        activos={f.areaDesde > AREA.min || f.areaHasta < AREA.max ? 1 : 0}
      >
        <Rango
          nombre="Área"
          limites={AREA}
          valor={[f.areaDesde, f.areaHasta]}
          formato={(n) => `${n} m²`}
          onChange={([areaDesde, areaHasta]) =>
            cambia({ areaDesde, areaHasta })
          }
        />
      </Desplegable>

      {proyectos && (
        <>
          <Desplegable label="Constructora" activos={f.constructora ? 1 : 0}>
            <Opciones
              name="constructora"
              enColumna
              valor={f.constructora}
              onChange={(constructora) => cambia({ constructora })}
              opciones={conCualquiera(constructoras)}
            />
          </Desplegable>
          <Desplegable label="Entrega" activos={f.entrega ? 1 : 0}>
            <Opciones
              name="entrega"
              valor={f.entrega}
              onChange={(entrega) => cambia({ entrega })}
              opciones={conCualquiera(aniosEntrega)}
            />
          </Desplegable>
        </>
      )}

      <Desplegable
        label={proyectos ? "Zonas comunes" : "Características"}
        activos={f.car.length}
        ancho
      >
        <div className="flex max-h-[300px] flex-col gap-3 overflow-auto overscroll-contain">
          {(proyectos ? zonasComunes : caracteristicas).map(
            ([grupo, lista]) => (
              <fieldset
                key={grupo}
                className="grid grid-cols-2 gap-x-3 gap-y-2"
              >
                <legend className="mb-2 text-xs font-semibold text-muted-foreground">
                  {grupo}
                </legend>
                {lista.map((c) => (
                  <label
                    key={c}
                    className="flex cursor-pointer items-center gap-2 text-sm"
                  >
                    <Checkbox
                      checked={f.car.includes(c)}
                      onCheckedChange={(on) =>
                        cambia({
                          car: on
                            ? [...f.car, c]
                            : f.car.filter((x) => x !== c),
                        })
                      }
                    />
                    {c}
                  </label>
                ))}
              </fieldset>
            )
          )}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5">
          <button
            type="button"
            onClick={() => cambia({ car: [] })}
            className="cursor-pointer text-sm font-semibold underline underline-offset-4"
          >
            Quitar selección
          </button>
          <button
            type="submit"
            className={cn(buttonVariants(), "cursor-pointer")}
          >
            Aplicar
          </button>
        </div>
      </Desplegable>

      <button
        type="submit"
        className={cn(buttonVariants({ size: "lg" }), "cursor-pointer")}
      >
        Ver {total}
      </button>
    </form>
  )
}

/** Filtros aplicados al listado, cada uno con su botón para quitarlo. */
export function FiltrosActivos({
  filtros: f,
  base,
  tipo,
}: {
  filtros: Filtros
  base: string
  tipo?: string
}) {
  const url = (cambio: Partial<Filtros>) => {
    const q = new URLSearchParams()
    if (tipo) q.set("tipo", tipo)
    const s = escribirFiltros({ ...f, ...cambio }, q).toString()
    return s ? `${base}?${s}` : base
  }
  const chips: [string, Partial<Filtros>][] = []
  if (f.zona) chips.push([f.zona, { zona: "" }])
  if (f.inmueble) chips.push([f.inmueble, { inmueble: "" }])
  if (f.etapa) chips.push([f.etapa, { etapa: "" }])
  if (f.desde > PRECIO.min)
    chips.push([`Desde ${precioM(f.desde)}`, { desde: PRECIO.min }])
  if (f.hasta < PRECIO.max)
    chips.push([`Hasta ${precioM(f.hasta)}`, { hasta: PRECIO.max }])
  if (f.hab) chips.push([`${f.hab} hab.`, { hab: "" }])
  if (f.banos) chips.push([`${f.banos} baños`, { banos: "" }])
  if (f.areaDesde > AREA.min)
    chips.push([`Desde ${f.areaDesde} m²`, { areaDesde: AREA.min }])
  if (f.areaHasta < AREA.max)
    chips.push([`Hasta ${f.areaHasta} m²`, { areaHasta: AREA.max }])
  if (f.constructora) chips.push([f.constructora, { constructora: "" }])
  if (f.entrega) chips.push([`Entrega ${f.entrega}`, { entrega: "" }])
  f.car.forEach((c) => chips.push([c, { car: f.car.filter((x) => x !== c) }]))
  if (!chips.length) return null

  return (
    <div
      aria-label="Filtros activos"
      className="flex flex-wrap items-center gap-2"
    >
      {chips.map(([l, cambio]) => (
        <Chip key={l} label={l} href={url(cambio)} />
      ))}
      <Link
        href={url(sinFiltros)}
        className="text-sm font-semibold underline underline-offset-4"
      >
        Limpiar filtros
      </Link>
    </div>
  )
}
