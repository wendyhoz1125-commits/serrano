"use client"

import Link from "@/components/site/link"
import { ArrowLeft, Check, Info, TriangleAlert, FileText } from "lucide-react"
import { useId } from "react"

import { Photo } from "@/components/photo"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { formatCOP } from "@/lib/format"
import type { EstadoMiOferta, EstadoOferta, Ofertable } from "@/lib/ofertas"
import { cn } from "@/lib/utils"

/** Título de página con acciones a la derecha. */
export function PageHead({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
      <div>
        <h1 className="text-[clamp(26px,3.1vw,34px)] leading-tight">{title}</h1>
        {subtitle && <p className="mt-1.5 text-lg">{subtitle}</p>}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-3 max-sm:w-full">
          {actions}
        </div>
      )}
    </div>
  )
}

export function BackLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      <ArrowLeft aria-hidden />
      {children}
    </Link>
  )
}

/** Pasos del asistente: hecho, actual y pendiente. */
export function Stepper({ steps, now }: { steps: string[]; now: number }) {
  return (
    <Card className="px-7 py-5 max-sm:px-4">
      <ol aria-label="Pasos" className="flex items-start">
        {steps.map((s, k) => {
          const state = k < now ? "done" : k === now ? "now" : "todo"
          return (
            <li
              key={s}
              aria-current={state === "now" ? "step" : undefined}
              className="relative flex min-w-0 flex-1 flex-col items-center gap-2 text-center"
            >
              {k > 0 && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-4 right-1/2 h-[3px] w-full -translate-y-1/2 rounded bg-border",
                    k <= now && "bg-success"
                  )}
                />
              )}
              <span
                className={cn(
                  "relative z-10 flex size-8 items-center justify-center rounded-full border-[2.5px] border-border bg-background text-sm font-bold text-muted-foreground",
                  state === "done" &&
                    "border-success bg-success text-background",
                  state === "now" &&
                    "border-primary bg-primary text-primary-foreground"
                )}
              >
                {state === "done" ? (
                  <Check aria-hidden className="size-4" strokeWidth={3} />
                ) : (
                  k + 1
                )}
              </span>
              <b
                className={cn(
                  "text-sm",
                  state === "now"
                    ? "font-semibold whitespace-nowrap text-foreground"
                    : "font-medium text-muted-foreground max-sm:sr-only"
                )}
              >
                {s}
              </b>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}

/** Aviso lateral con borde a la izquierda. */
export function Note({
  title,
  children,
  className,
}: {
  title: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      role="note"
      className={cn(
        "flex gap-3 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5",
        className
      )}
    >
      <Info aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <b>{title}</b>
        <span className="text-[14px]">{children}</span>
      </div>
    </div>
  )
}

/** Franja de aviso grande: info, atención o listo. */
export function Banner({
  tone = "info",
  title,
  children,
  action,
}: {
  tone?: "info" | "warn" | "ok"
  title: string
  children?: React.ReactNode
  action?: React.ReactNode
}) {
  const Icon = tone === "warn" ? TriangleAlert : tone === "ok" ? Check : Info
  return (
    <div
      role="status"
      className={cn(
        "flex flex-wrap items-center gap-4 rounded-xl border-2 px-5 py-4",
        tone === "info" && "border-border bg-accent",
        tone === "warn" && "border-primary bg-background",
        tone === "ok" && "border-success bg-success-soft"
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground",
          tone === "ok" && "bg-success"
        )}
      >
        <Icon aria-hidden className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <b className="block text-lg">{title}</b>
        {children && <span className="block">{children}</span>}
      </div>
      {action}
    </div>
  )
}

/** Línea de tiempo vertical de un proceso. */
export function Timeline({
  items,
}: {
  items: {
    /** alert: en pausa porque espera algo de la persona. */
    state: "done" | "now" | "alert" | "todo"
    title: string
    text: React.ReactNode
  }[]
}) {
  return (
    <ol className="flex flex-col">
      {items.map((it, k) => (
        <li
          key={k}
          aria-current={
            it.state === "now" || it.state === "alert" ? "step" : undefined
          }
          className="relative flex gap-4 pb-6 last:pb-0"
        >
          {k < items.length - 1 && (
            <span
              aria-hidden
              className={cn(
                "absolute top-10 bottom-0.5 left-[18px] w-[3px] rounded bg-border",
                it.state === "done" && "bg-success"
              )}
            />
          )}
          <span
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full border-[2.5px] border-border bg-background font-bold text-muted-foreground",
              it.state === "done" &&
                "border-success bg-success text-background",
              it.state === "now" &&
                "border-primary bg-primary text-primary-foreground",
              it.state === "alert" &&
                "border-primary text-foreground ring-[6px] ring-primary/10"
            )}
          >
            {it.state === "done" ? (
              <Check aria-hidden className="size-4" strokeWidth={3} />
            ) : it.state === "alert" ? (
              "!"
            ) : (
              k + 1
            )}
          </span>
          <div className="flex flex-col">
            <b>{it.title}</b>
            <div className="text-[14px] text-muted-foreground">{it.text}</div>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** Lista de pares "etiqueta … valor". */
export function Rows({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="flex flex-col">
      {items.map(([k, v]) => (
        <div
          key={k}
          className="flex items-baseline justify-between gap-4 border-t border-border py-2.5 first:border-t-0"
        >
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="text-right font-semibold text-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Gastos que se suman al finalizar la compra, aparte del precio y la comisión. */
export function GastosAgregados({
  filas,
  descuento,
}: {
  filas: [string, number][]
  /** Se le restan a quien vende. */
  descuento?: boolean
}) {
  return (
    <section
      aria-label="Gastos agregados"
      className="border-t border-border pt-3"
    >
      <b className="text-lg">Gastos agregados</b>
      <Rows
        items={filas.map(([k, n]) => [
          k,
          `${descuento ? "− " : ""}${formatCOP(n)}`,
        ])}
      />
    </section>
  )
}

/** Tarjeta del inmueble o proyecto sobre el que se ofrece. */
export function OfertableCard({
  o,
  extra,
}: {
  o: Ofertable
  extra?: [string, React.ReactNode][]
}) {
  return (
    <Card className="gap-3 p-5">
      <div className="flex items-center gap-4">
        <div className="relative size-[72px] shrink-0 overflow-hidden rounded-xl">
          <Photo tone={o.tone} label={o.name} />
        </div>
        <div className="min-w-0">
          <h3 className="font-heading text-xl leading-tight font-semibold">
            {o.name}
          </h3>
          <span className="text-muted-foreground">{o.city}</span>
        </div>
      </div>
      <Rows
        items={[
          [
            o.priceFrom ? "Precio desde" : "Precio publicado",
            <b key="p">{formatCOP(o.price)}</b>,
          ],
          ...(extra ?? []),
        ]}
      />
    </Card>
  )
}

/** Campo con etiqueta, ayuda y error. */
/** Marca de campo opcional: tipografía regular y tono suave, con menos peso que la etiqueta. */
export function Opcional() {
  return <span className="font-normal text-muted-foreground"> (opcional)</span>
}

/** Etiqueta de campo: si el texto termina en "(opcional)", esa marca va en tipografía regular. */
function Etiqueta({ texto }: { texto: string }) {
  const m = texto.match(/^(.*?)\s*\(opcional\)$/)
  return m ? (
    <>
      {m[1]}
      <Opcional />
    </>
  ) : (
    <>{texto}</>
  )
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string
  hint?: string
  error?: string
  children: (id: string) => React.ReactNode
}) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold whitespace-nowrap">
        <Etiqueta texto={label} />
      </label>
      {children(id)}
      {error ? (
        <span
          role="alert"
          className="text-[14px] font-semibold text-destructive"
        >
          {error}
        </span>
      ) : (
        hint && (
          <span className="text-[14px] text-muted-foreground">{hint}</span>
        )
      )}
    </div>
  )
}

/** Entrada de dinero en pesos, con puntos de miles mientras se escribe. */
export function MoneyInput({
  id,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id: string
  value: number
  onChange: (n: number) => void
  invalid?: boolean
  /** id del texto que explica el error. */
  describedBy?: string
}) {
  return (
    <Input
      id={id}
      inputMode="numeric"
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      value={`$ ${value ? value.toLocaleString("es-CO") : ""}`}
      onChange={(e) => {
        const n = Number(e.target.value.replace(/\D/g, ""))
        onChange(Number.isFinite(n) ? n : 0)
      }}
    />
  )
}

/** Opciones en tarjetas, una sola elegida. */
export function RadioTiles<T extends string>({
  label,
  value,
  onChange,
  options,
  cols = 3,
}: {
  label: string
  value: T
  onChange: (v: T) => void
  /** Sin `icon`, la opción muestra un círculo de selección (p. ej. Sí / No). */
  options: { value: T; title: string; text?: string; icon?: React.ReactNode }[]
  cols?: 2 | 3
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "grid gap-3",
        cols === 2 ? "grid-cols-2" : "sm:grid-cols-3"
      )}
    >
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background p-3 text-left transition-colors hover:border-primary",
              on && "border-primary bg-accent shadow-[0_0_0_1px_var(--primary)]"
            )}
          >
            {o.icon ? (
              <span
                className={cn(
                  "flex size-[34px] shrink-0 items-center justify-center rounded-full bg-accent [&_svg]:size-[18px]",
                  on && "bg-primary text-primary-foreground"
                )}
              >
                {o.icon}
              </span>
            ) : (
              <span
                aria-hidden
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-input bg-background",
                  on && "border-primary"
                )}
              >
                {on && <span className="size-2.5 rounded-full bg-primary" />}
              </span>
            )}
            <span className="flex min-w-0 flex-col">
              <b className="text-[14px]">{o.title}</b>
              {o.text && (
                <span className="text-sm text-muted-foreground">{o.text}</span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Estados de una oferta, siempre de una palabra. */
export type EstadoTarjeta =
  | EstadoOferta
  | EstadoMiOferta
  | "comprada"
  | "vendida"
  | "desistimiento"
  | "desistida"
  | "separada"
  | "mora"
  | "entregada"
  | "retirada"

const estadoOferta: Record<
  EstadoTarjeta,
  [string, "brand" | "info" | "success" | "secondary"]
> = {
  nueva: ["Nueva", "brand"],
  enviada: ["Enviada", "brand"],
  contraoferta: ["Contraoferta", "info"],
  aceptada: ["Aceptada", "success"],
  rechazada: ["Rechazada", "secondary"],
  vencida: ["Vencida", "secondary"],
  espera: ["Espera", "secondary"],
  comprada: ["Comprada", "success"],
  vendida: ["Vendida", "success"],
  desistimiento: ["Desistimiento", "info"],
  desistida: ["Desistida", "secondary"],
  separada: ["Separada", "success"],
  mora: ["Mora", "info"],
  entregada: ["Entregada", "success"],
  retirada: ["Retirada", "secondary"],
  cerrada: ["Cerrada", "secondary"],
}

export function EstadoBadge({ estado }: { estado: EstadoTarjeta }) {
  const [texto, variante] = estadoOferta[estado]
  return <Badge variant={variante}>{texto}</Badge>
}

/** Iniciales en un círculo oscuro. */
export function Avatar({
  initials,
  size = 44,
}: {
  initials: string
  size?: number
}) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground"
    >
      {initials}
    </span>
  )
}

/** Panel centrado de resultado: listo / atención. */
export function ResultCard({
  title,
  children,
  chip,
  actions,
}: {
  title: string
  children: React.ReactNode
  chip?: string
  actions?: React.ReactNode
}) {
  return (
    <Card className="items-center gap-3 px-8 py-10 text-center">
      <span className="pop-in flex size-[72px] items-center justify-center rounded-full bg-success text-background">
        <Check aria-hidden className="size-9" strokeWidth={3} />
      </span>
      <h2 className="text-3xl">{title}</h2>
      <p className="max-w-[640px] text-lg">{children}</p>
      {chip && (
        <span className="rounded-full border border-border bg-accent px-4 py-1.5 font-semibold text-accent-foreground">
          {chip}
        </span>
      )}
      {actions && (
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {actions}
        </div>
      )}
    </Card>
  )
}

/** Franja "Cómo funciona": pasos numerados en una línea (se apilan si no caben). */
export function ComoFunciona({ pasos }: { pasos: string[] }) {
  return (
    <div className="@container">
      <div
        aria-label="Cómo funciona"
        className="flex flex-col gap-2 rounded-xl border border-border bg-accent px-5 py-3.5 text-[14px] @min-[925px]:flex-row @min-[925px]:items-center @min-[925px]:gap-x-4"
      >
        <b>Cómo funciona</b>
        {pasos.map((t, k) => (
          <span key={t} className="flex items-center gap-x-4">
            <span aria-hidden className={cn(k === 0 && "@min-[925px]:hidden")}>
              →
            </span>
            <span className="flex items-center gap-2">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {k + 1}
              </span>
              {t}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

/** Tarjetas de reporte: un número por tarjeta, en una fila que se acomoda al ancho. */
export function Reporte({ items }: { items: [string, number][] }) {
  return (
    <dl className="m-0 grid grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))] gap-4">
      {items.map(([titulo, valor]) => (
        <div
          key={titulo}
          className="flex flex-col gap-0.5 rounded-xl border border-border bg-background px-[18px] py-3.5"
        >
          <dt className="text-[14px] whitespace-nowrap text-muted-foreground">
            {titulo}
          </dt>
          <dd className="m-0 font-heading text-[22px] font-semibold">
            {valor.toLocaleString("es-CO")}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Datos de todas las personas que asisten a una visita: quien agenda y sus acompañantes. */
export function Asistentes({
  personas,
}: {
  personas: {
    nombre: string
    correo: string
    identificacion: string
    telefono: string
  }[]
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <b>
        Quiénes asisten ({personas.length}{" "}
        {personas.length === 1 ? "persona" : "personas"})
      </b>
      <ul className="flex flex-col gap-2.5">
        {personas.map((p, i) => (
          <li
            key={i}
            className="flex flex-col gap-1 rounded-lg border border-border px-4 py-3"
          >
            <div className="flex items-center justify-between gap-3">
              <b>{p.nombre}</b>
              <span className="text-sm text-muted-foreground">
                {i === 0 ? "Quien agenda" : `Acompañante ${i}`}
              </span>
            </div>
            <span className="text-[14px] text-muted-foreground">
              {[`C.C. ${p.identificacion}`, p.telefono]
                .filter(Boolean)
                .join(" · ")}
            </span>
            {p.correo && (
              <span className="text-[14px] break-all text-muted-foreground">
                {p.correo}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

const firmaEstado = {
  pendiente: ["brand", "Pendiente"],
  firmo: ["success", "Firmó"],
  espera: ["secondary", "En espera"],
  cita: ["secondary", "En la cita"],
} as const

/** Persona que firma un documento y en qué va. */
export function Firmante({
  ini,
  nombre,
  rol,
  estado,
  cuando,
}: {
  ini: string
  nombre: string
  rol: string
  estado: keyof typeof firmaEstado
  cuando: string
}) {
  const [variante, texto] = firmaEstado[estado]
  return (
    <div className="flex items-center gap-3.5 rounded-xl border border-border px-4 py-3">
      <Avatar initials={ini} />
      <div className="flex min-w-0 flex-1 flex-col">
        <b>{nombre}</b>
        <span className="text-[14px] text-muted-foreground">{rol}</span>
      </div>
      <div className="flex flex-col items-end gap-1">
        <Badge variant={variante}>{texto}</Badge>
        <span className="text-sm text-muted-foreground">{cuando}</span>
      </div>
    </div>
  )
}

/** Fila de un documento para revisar antes de firmar. */
export function DocRow({
  archivo,
  detalle,
}: {
  archivo: string
  detalle: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-3.5 border-y border-border py-3.5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent">
        <FileText aria-hidden className="size-5" />
      </span>
      <div className="flex min-w-40 flex-1 flex-col">
        <b>{archivo}</b>
        <span className="text-[14px] text-muted-foreground">{detalle}</span>
      </div>
      <Button variant="outline" size="sm">
        Ver documento
      </Button>
    </div>
  )
}
