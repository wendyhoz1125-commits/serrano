"use client"

import Link from "@/components/site/link"
import { usePathname } from "next/navigation"
import { ChevronDown, ChevronRight, Ellipsis, House } from "lucide-react"

import { AutoCloseMenus } from "@/components/site/auto-close-menus"
import { getVisita } from "@/lib/agenda"
import { getCierre } from "@/lib/cierre"
import {
  getMiOferta,
  getOfertable,
  getOfertaCerrada,
  getPublicacion,
} from "@/lib/ofertas"
import { cn } from "@/lib/utils"

type Crumb = { label: string; href?: string }

/** Migas de pan según la ruta; los nombres de inmuebles y personas salen de los datos. */
function migas(pathname: string): Crumb[] {
  const [, , a = "", b = "", c = "", d = "", e = ""] = pathname.split("/")
  const inicio: Crumb = { label: "Inicio", href: "/plataforma" }
  if (!a) return [{ label: "Inicio" }]

  switch (a) {
    case "oferta":
      return [
        inicio,
        {
          label:
            getOfertable(b)?.kind === "proyecto"
              ? "Comprar en el proyecto"
              : "Hacer una oferta",
        },
        { label: getOfertable(b)?.name ?? "Inmueble" },
      ]
    case "compra-proyecto":
      return [
        inicio,
        { label: "Mis ofertas", href: "/plataforma/mis-ofertas" },
        { label: getOfertable(b)?.name ?? "Proyecto" },
      ]
    case "visita":
      return [
        inicio,
        { label: "Agendar visita" },
        { label: getOfertable(b)?.name ?? "Inmueble" },
      ]
    case "mis-ofertas": {
      if (!b) return [inicio, { label: "Mis ofertas" }]
      const o = getMiOferta(b) ?? getOfertaCerrada(b)
      return [
        inicio,
        { label: "Mis ofertas", href: "/plataforma/mis-ofertas" },
        {
          label: o ? (getOfertable(o.ofertableId)?.name ?? "Oferta") : "Oferta",
        },
      ]
    }
    case "cierre": {
      const cierre = getCierre(b)
      const paso =
        {
          apartado: "Apartar con el 1 %",
          promesa: "Firmar la promesa",
          pago: "Pagar el 10 %",
          liquidacion: "Liquidación de costos",
          saldo: "Pagar el saldo",
          firmadas: "Escrituras firmadas",
          escrituras: "Cita en la notaría",
        }[c as "promesa"] ?? "Cierre"
      return [
        inicio,
        { label: "Mis ofertas", href: "/plataforma/mis-ofertas" },
        {
          label: cierre?.item.name ?? "Oferta",
          href: `/plataforma/mis-ofertas/${b}`,
        },
        { label: paso },
      ]
    }
    case "vender": {
      const base: Crumb[] = [inicio]
      if (!b) return [...base, { label: "Mis inmuebles y proyectos" }]
      base.push({
        label: "Mis inmuebles y proyectos",
        href: "/plataforma/vender",
      })
      const p = getPublicacion(c)
      if (!p) return base
      if (b === "no-aprobada") return [...base, { label: p.nombre }]
      const ofertas: Crumb = {
        label: p.nombre,
        href: `/plataforma/vender/ofertas/${p.id}`,
      }
      if (b === "estado")
        return [...base, { label: p.nombre }, { label: "Estado" }]
      if (b === "estadisticas")
        return [...base, { label: p.nombre }, { label: "Estadísticas" }]
      if (b === "contrato")
        return [...base, { label: p.nombre }, { label: "Firmar contrato" }]
      if (!d) return [...base, { label: p.nombre }, { label: "Ofertas" }]
      const o = p.ofertas.find((x) => x.id === d)
      return [
        ...base,
        ofertas,
        { label: "Ofertas", href: `/plataforma/vender/ofertas/${p.id}` },
        ...(e === "costos"
          ? [
              {
                label: o?.comprador ?? "Oferta",
                href: `/plataforma/vender/ofertas/${p.id}/${d}`,
              },
              { label: "Liquidación de costos" },
            ]
          : [{ label: o?.comprador ?? "Oferta" }]),
      ]
    }
    case "agenda": {
      if (!b) return [inicio, { label: "Agenda" }]
      const agenda: Crumb = { label: "Agenda", href: "/plataforma/agenda" }
      if (b === "proponer")
        return [
          inicio,
          agenda,
          { label: "Proponer otra hora" },
          { label: getVisita(c)?.quien ?? "Solicitud" },
        ]
      return [inicio, agenda, { label: "Mi visita" }]
    }
    case "ventas":
    case "proyectos": {
      const lista: Crumb = {
        label: a === "ventas" ? "Usados" : "Proyectos",
        href: `/plataforma/${a}`,
      }
      if (!b) return [inicio, { label: lista.label }]
      return [inicio, lista, { label: getOfertable(b)?.name ?? lista.label }]
    }
    case "financiacion":
      return [inicio, { label: "Créditos" }]
    case "creditos":
      return b === "nueva" || b === "opciones" || b === "solicitud"
        ? [
            inicio,
            { label: "Solicitudes de crédito", href: "/plataforma/creditos" },
            {
              label:
                b === "opciones"
                  ? "Opciones de crédito"
                  : b === "solicitud"
                    ? "Estado de la solicitud"
                    : "Nueva solicitud",
            },
          ]
        : [inicio, { label: "Solicitudes de crédito" }]
    case "proteccion":
      return b === "cotizar" || b === "solicitud"
        ? [
            inicio,
            { label: "Mis seguros", href: "/plataforma/proteccion" },
            { label: b === "cotizar" ? "Nueva solicitud" : "Solicitud" },
          ]
        : [inicio, { label: "Mis seguros" }]
    case "ayuda":
      return [inicio, { label: "Ayuda" }]
    case "notificaciones":
      return [inicio, { label: "Notificaciones" }]
    case "perfil":
      return [inicio, { label: "Mi perfil" }]
    case "publicar":
      return [
        inicio,
        { label: "Mis inmuebles y proyectos", href: "/plataforma/vender" },
        {
          label:
            b === "editar-proyecto" ||
            (b === "ajustes" && getPublicacion(c)?.tipo === "proyecto")
              ? "Editar proyecto"
              : b === "editar-inmueble" || b === "ajustes"
                ? "Editar inmueble"
                : b === "proyecto"
                  ? "Nuevo proyecto"
                  : "Nuevo inmueble",
        },
      ]
    default:
      return [inicio]
  }
}

/** Con más de 3 tramos, los de en medio se agrupan en un menú "…" (un select). */
const MAX = 3

type Parte = Crumb | { medio: Crumb[] }

function Separador() {
  return <ChevronRight aria-hidden className="size-4 shrink-0" />
}

/** Menú "…" con los tramos que no caben: cada uno es un enlace. */
function Medio({ tramos }: { tramos: Crumb[] }) {
  return (
    <details data-autoclose className="relative">
      <summary
        aria-label={`Ver ${tramos.length} ${tramos.length === 1 ? "tramo intermedio" : "tramos intermedios"}`}
        className="flex h-7 cursor-pointer list-none items-center gap-0.5 rounded-md border border-border px-2 font-bold text-foreground hover:bg-accent [&::-webkit-details-marker]:hidden"
      >
        <Ellipsis aria-hidden className="size-4" />
        <ChevronDown aria-hidden className="size-3.5" />
      </summary>
      <ul className="absolute top-full left-0 z-30 mt-1.5 flex min-w-[240px] flex-col rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10">
        {tramos.map((m, j) => (
          <li key={j}>
            {m.href ? (
              <Link
                href={m.href}
                className="block rounded-md px-2 py-1.5 text-sm text-foreground hover:bg-accent"
              >
                {m.label}
              </Link>
            ) : (
              <span className="block px-2 py-1.5 text-sm text-muted-foreground">
                {m.label}
              </span>
            )}
          </li>
        ))}
      </ul>
    </details>
  )
}

function Lista({
  partes,
  className,
  inicioIcono,
}: {
  partes: Parte[]
  className: string
  /** En móvil el primer tramo (Inicio) se muestra solo como ícono. */
  inicioIcono?: boolean
}) {
  return (
    <ol
      className={cn(
        "items-center gap-x-1 gap-y-1 text-[14px] text-muted-foreground",
        className
      )}
    >
      {partes.map((p, k) => {
        const ultimo = k === partes.length - 1
        if ("medio" in p) {
          return (
            <li key={k} className="flex items-center gap-1">
              <Separador />
              <Medio tramos={p.medio} />
            </li>
          )
        }
        const icono = inicioIcono && k === 0
        return (
          <li
            key={k}
            className={cn(
              "flex min-w-0 items-center gap-1",
              ultimo && "flex-1"
            )}
          >
            {k > 0 && <Separador />}
            {p.href && !ultimo ? (
              <Link
                href={p.href}
                aria-label={icono ? p.label : undefined}
                className={cn(
                  "underline-offset-4 hover:text-foreground hover:underline",
                  icono &&
                    "flex size-7 items-center justify-center rounded-md text-foreground no-underline hover:bg-accent"
                )}
              >
                {icono ? <House aria-hidden className="size-4" /> : p.label}
              </Link>
            ) : (
              <span
                aria-current={ultimo ? "page" : undefined}
                className={cn(
                  ultimo && "truncate font-semibold text-foreground"
                )}
              >
                {p.label}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export function Breadcrumbs() {
  const items = migas(usePathname().replace(/\/$/, ""))
  if (items.length < 2) return null

  /* Escritorio y tablet: hasta 3 tramos se ven completos; con más, los de en medio pasan al menú "…". */
  const partes: Parte[] =
    items.length > MAX
      ? [
          items[0],
          { medio: items.slice(1, items.length - 2) },
          ...items.slice(-2),
        ]
      : items

  /* Móvil: Inicio solo como ícono, el menú "…" con todo lo intermedio y el nombre del lugar donde se está. */
  const movil: Parte[] =
    items.length > 2
      ? [items[0], { medio: items.slice(1, -1) }, items[items.length - 1]]
      : items

  return (
    <nav aria-label="Ruta" className="-mb-2 min-w-0">
      <AutoCloseMenus />
      <Lista partes={partes} className="hidden flex-wrap md:flex" />
      <Lista
        partes={movil}
        inicioIcono
        className="flex flex-nowrap md:hidden"
      />
    </nav>
  )
}
