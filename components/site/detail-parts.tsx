import { SoloSitio } from "@/components/site/link"
import { MapPin } from "lucide-react"

import { Photo } from "@/components/photo"
import { BackButton } from "@/components/site/back-button"
import { AsideActions } from "@/components/site/aside-actions"
import { Card, CardHeader } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import { cn } from "@/lib/utils"

export function BackBar({
  href,
  label,
  crumbs,
}: {
  href: string
  label: string
  crumbs: string
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <BackButton href={href} label={label} />
      {/* Dentro de la plataforma la ruta la muestran las migas de pan del marco. */}
      <SoloSitio>
        <nav aria-label="Ruta" className="text-muted-foreground">
          {crumbs}
        </nav>
      </SoloSitio>
    </div>
  )
}

export { Gallery } from "@/components/site/gallery"

export function Where({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-lg font-medium text-muted-foreground">
      <MapPin aria-hidden className="size-5" strokeWidth={2.2} />
      {children}
    </p>
  )
}

/** Tarjeta lateral fija: precio, aviso de cuenta y acciones (sin sesión). */
export function AccountAside({
  priceLabel,
  price,
  title,
  subtitle,
  offerHref,
  visitHref,
  agendaId,
  children,
}: {
  /** Sin sesión, muestra el formulario de agenda en lugar del aviso de cuenta. */
  agendaId?: string
  priceLabel?: string
  price?: string
  title?: string
  subtitle?: string
  /** Si hay sesión, el botón principal lleva a hacer una oferta. */
  offerHref?: string
  /** Si hay sesión, el botón secundario lleva a agendar una visita. */
  visitHref?: string
  children?: React.ReactNode
}) {
  return (
    <Card className="gap-4 p-8 lg:sticky lg:top-24">
      <CardHeader>
        {title && <h3 className="text-2xl">{title}</h3>}
        {subtitle && <span className="text-muted-foreground">{subtitle}</span>}
        {price && (
          <>
            <span className="text-muted-foreground">{priceLabel}</span>
            <span className="text-[28px] leading-tight font-bold">{price}</span>
            <a
              href="#gastos-escrituras"
              className="text-[14px] text-muted-foreground underline underline-offset-2"
            >
              Más gastos de escrituras
            </a>
          </>
        )}
      </CardHeader>
      {children}
      <AsideActions
        offerHref={offerHref}
        visitHref={visitHref}
        agendaId={agendaId}
      />
    </Card>
  )
}

/** Gastos de la escritura que paga quien compra, además del valor del inmueble. */
export function GastosEscrituras({
  price,
  desde,
  proyecto,
}: {
  price: number
  /** En un proyecto el valor es "desde". */
  desde?: boolean
  proyecto?: boolean
}) {
  /* Derechos notariales: 0,54 % del valor en total; por costumbre, la mitad la paga cada parte. */
  const notariales = Math.round(price * 0.0027)
  return (
    <section id="gastos-escrituras" className="flex flex-col gap-4">
      <h2 className="text-[28px]">Gastos de escrituras</h2>
      <p className="max-w-[72ch] text-lg">
        El precio {proyecto ? "del proyecto" : "del inmueble"} no incluye los
        gastos de la escritura: al valor que acuerdes hay que sumarle estos
        gastos.
      </p>
      <Card className="gap-0 p-0">
        <dl className="flex flex-col">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-6 py-4">
            <div className="flex flex-col">
              <dt className="font-semibold">Gastos notariales</dt>
              <dd className="text-[14px] text-muted-foreground">
                0,27 % del valor: es la mitad del 0,54 % total. La otra mitad la
                paga quien vende.
              </dd>
            </div>
            <span className="text-lg font-bold whitespace-nowrap">
              {desde && "Desde "}
              {formatCOP(notariales)}
            </span>
          </div>
          <div className="flex flex-col border-t border-border px-6 py-4">
            <dt className="font-semibold">Registro y beneficencia</dt>
            <dd className="text-[14px] text-muted-foreground">
              Son impuestos que se pagan al registrar la escritura. La notaría
              te da el valor exacto al firmar.
            </dd>
          </div>
        </dl>
      </Card>
      <p className="text-[14px] text-muted-foreground">
        Valor de referencia calculado sobre{" "}
        {desde ? "el precio desde" : "el precio"} {formatCOP(price)}. El valor
        final depende de lo que acuerdes.
      </p>
    </section>
  )
}
