import Link, { SoloSitio } from "@/components/site/link"
import { Check } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const darkGradient =
  "bg-[linear-gradient(90deg,#0b0c0d_0%,#1a1c1e_45%,#3c4044_100%)]"

/** Ancho único de contenido: mismas líneas izquierda y derecha en todo el sitio. */
export function Container({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[1440px] px-5 md:px-8", className)}
      {...props}
    />
  )
}

export function Eyebrow({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "text-base font-semibold tracking-[0.06em] text-muted-foreground uppercase",
        className
      )}
      {...props}
    />
  )
}

/** Cabecera de sección: etiqueta, título, texto y una acción a la derecha. */
export function SectionHead({
  eyebrow,
  title,
  text,
  action,
  tone = "light",
  className,
}: {
  eyebrow: string
  title: string
  text?: string
  action?: React.ReactNode
  tone?: "light" | "dark"
  className?: string
}) {
  return (
    <div
      className={cn(
        "mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4",
        className
      )}
    >
      <div className="max-w-[760px]">
        <Eyebrow className={tone === "dark" ? "text-[#e3e6e9]" : undefined}>
          {eyebrow}
        </Eyebrow>
        <h2
          className={cn(
            "mt-2 text-[clamp(24px,3.1vw,33px)]",
            tone === "dark" && "text-white"
          )}
        >
          {title}
        </h2>
        {text && (
          <p
            className={cn(
              "mt-2 max-w-[560px]",
              tone === "dark" ? "text-[#e4e7ea]" : "text-foreground"
            )}
          >
            {text}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}

/** Lista de beneficios con ✓, con poca separación entre ítems. */
export function CheckList({
  items,
  cols = 1,
  className,
  markClassName,
}: {
  items: string[]
  cols?: 1 | 2
  className?: string
  markClassName?: string
}) {
  return (
    <ul
      className={cn(
        "grid gap-x-7 gap-y-1.5",
        cols === 2 && "sm:grid-cols-2",
        className
      )}
    >
      {items.map((t) => (
        <li key={t} className="flex items-start gap-3 leading-snug">
          <Check
            aria-hidden
            strokeWidth={3}
            className={cn("mt-1 size-4 flex-none text-success", markClassName)}
          />
          {t}
        </li>
      ))}
    </ul>
  )
}

/** Tarjeta de dato: icono + etiqueta al lado y el valor debajo. */
export function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex flex-1 basis-[130px] flex-col items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-4 text-center">
      <span className="flex items-center justify-center gap-2 font-medium text-muted-foreground [&_svg]:size-[22px] [&_svg]:text-foreground">
        {icon}
        {label}
      </span>
      <b className="font-heading text-[24px] leading-tight font-semibold text-foreground">
        {value}
      </b>
    </div>
  )
}

/** Franja oscura: invita a crear cuenta (el primer botón es blanco relleno, el segundo de contorno). */
export function AccountBand() {
  return (
    <SoloSitio>
      <section
        className={cn(
          "on-dark flex flex-wrap items-center justify-between gap-x-10 gap-y-6 rounded-2xl p-8 text-white md:px-10",
          darkGradient
        )}
      >
        <div className="flex min-w-[260px] flex-1 basis-[420px] flex-col gap-2">
          <h2 className="text-[24px] leading-tight text-white">
            Agenda visitas y negocia desde tu cuenta
          </h2>
          <p className="text-[#e4e7ea]">
            Crea tu cuenta una sola vez y úsala para comprar y para vender.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
          <Link href="/acceso" className={buttonVariants()}>
            Crear mi cuenta
          </Link>
          <Link
            href="/acceso?modo=login"
            className={buttonVariants({ variant: "outline" })}
          >
            Ya tengo cuenta
          </Link>
        </div>
      </section>
    </SoloSitio>
  )
}

/** Invitaciones comerciales: créditos (oscura) y seguro (clara). */
export function FinanceInsuranceCtas() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section
        aria-labelledby="pr-fin"
        className={cn(
          "on-dark flex flex-col items-start gap-4 rounded-2xl p-8 text-white md:p-10",
          darkGradient
        )}
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-white/15">
          <BanknoteIcon />
        </span>
        <Eyebrow className="text-[#e3e6e9]">Créditos</Eyebrow>
        <h2 id="pr-fin" className="text-[clamp(22px,2.3vw,28px)] text-white">
          Tu inmueble, con la cuota que se ajusta a ti
        </h2>
        <p className="max-w-[560px] text-lg text-[#e4e7ea]">
          Simula tu crédito, sube tus documentos y sigue el estado de tu
          solicitud desde tu cuenta, sin filas y a tu ritmo.
        </p>
        <CheckList
          markClassName="text-white"
          items={[
            "Simula tu cuota en línea",
            "Sube tus documentos desde tu cuenta",
            "Consulta el estado de tu solicitud",
          ]}
        />
        <div className="mt-2 flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
          <Link href="/acceso?modo=login" className={buttonVariants()}>
            Simular mi crédito
          </Link>
          <Link
            href="/financiacion"
            className={buttonVariants({ variant: "outline" })}
          >
            Ver cómo funciona
          </Link>
        </div>
      </section>

      <section
        aria-labelledby="pr-seg"
        className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-background p-8 md:p-10"
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-accent">
          <ShieldIcon />
        </span>
        <Eyebrow>Seguros</Eyebrow>
        <h2 id="pr-seg" className="text-[clamp(22px,2.3vw,28px)]">
          Protege tu nuevo hogar desde el primer día
        </h2>
        <p className="max-w-[560px] text-lg text-muted-foreground">
          Elige el seguro para tu inmueble, contrátalo desde tu cuenta y
          descarga tu póliza cuando la necesites.
        </p>
        <CheckList
          items={[
            "Compara y elige tu cobertura",
            "Contrata en línea, sin papeleo",
            "Descarga tu póliza y revisa tus pagos",
          ]}
        />
        <div className="mt-2 flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
          <Link href="/acceso?modo=login" className={buttonVariants()}>
            Cotizar mi seguro
          </Link>
          <Link
            href="/proteccion"
            className={buttonVariants({ variant: "outline" })}
          >
            Ver coberturas
          </Link>
        </div>
      </section>
    </div>
  )
}

function BanknoteIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  )
}
