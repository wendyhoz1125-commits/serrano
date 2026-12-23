/* Piezas de los formularios compactos: crear inmueble o proyecto, ofertas, crédito, seguro, visita, pago y perfil. */
import { cn } from "@/lib/utils"

/** Rejilla de campos: 3 o 2 columnas en computador, una en celular. */
export const g3 =
  "grid gap-x-4 gap-y-3.5 grid-cols-[repeat(auto-fill,minmax(min(100%,max(205px,calc((100%_-_32px)/3))),1fr))]"
export const g2 =
  "grid gap-x-4 gap-y-3.5 grid-cols-[repeat(auto-fit,minmax(min(100%,max(260px,calc(50%_-_8px))),1fr))]"

/** Sección con línea fina y título. `accion` va a la derecha del título. */
export function Seccion({
  titulo,
  accion,
  children,
}: {
  titulo: string
  accion?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-3 border-t border-border pt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-lg font-semibold">{titulo}</h3>
        {accion}
      </div>
      {children}
    </section>
  )
}

/** Valor calculado, con la misma forma de un campo pero sin poder escribirse. */
export function Valor({ id, children }: { id: string; children: string }) {
  return (
    <output
      id={id}
      className="flex min-h-8 w-full items-center rounded-lg bg-muted px-2.5 text-sm font-medium"
    >
      {children}
    </output>
  )
}

/** Opciones cortas en una sola línea. */
export function Segmentado<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: T
  onChange: (v: T) => void
  options: readonly T[]
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex min-h-8 max-w-full flex-wrap self-start rounded-lg border border-border bg-background p-0.5"
    >
      {options.map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={cn(
            "cursor-pointer rounded-md px-3.5 py-1 text-sm leading-snug font-medium text-muted-foreground hover:bg-accent hover:text-primary",
            value === v &&
              "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
          )}
        >
          {v}
        </button>
      ))}
    </div>
  )
}

/** Opciones que necesitan una explicación: título y una línea, sin ícono. */
export function Opciones<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: T
  onChange: (v: T) => void
  options: readonly { value: T; title: string; text: string }[]
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,205px),1fr))] gap-3"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex cursor-pointer flex-col gap-0.5 rounded-lg border border-border px-3.5 py-3 text-left text-sm leading-snug hover:border-primary hover:bg-accent active:translate-y-px",
            value === o.value && "border-primary bg-accent ring-1 ring-primary"
          )}
        >
          <span className="flex items-center gap-2 font-medium">
            <span
              aria-hidden
              className={cn(
                "size-4 shrink-0 rounded-full border border-input bg-background",
                value === o.value && "border-[5px] border-primary"
              )}
            />
            {o.title}
          </span>
          <span className="pl-6 text-muted-foreground">{o.text}</span>
        </button>
      ))}
    </div>
  )
}

export function Ayuda({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-sm leading-snug text-muted-foreground">
      {children}
    </span>
  )
}

export function Resumen({
  titulo,
  paso,
  ir,
  children,
}: {
  titulo: string
  paso: number
  ir: (p: number) => void
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border px-4 py-3.5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">{titulo}</h3>
        <button
          type="button"
          onClick={() => ir(paso)}
          className="cursor-pointer font-medium underline underline-offset-4"
        >
          Editar
        </button>
      </div>
      {children}
    </div>
  )
}

export function Datos({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="font-medium break-words">{v}</dd>
        </div>
      ))}
    </dl>
  )
}
