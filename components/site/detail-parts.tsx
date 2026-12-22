import { SoloSitio } from "@/components/site/link"
import { MapPin } from "lucide-react"

import { BackButton } from "@/components/site/back-button"
import { AsideActions } from "@/components/site/aside-actions"
import { Card, CardHeader } from "@/components/ui/card"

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
  offerLabel,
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
  offerLabel?: string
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
          </>
        )}
      </CardHeader>
      {children}
      <AsideActions
        offerHref={offerHref}
        offerLabel={offerLabel}
        visitHref={visitHref}
        agendaId={agendaId}
      />
    </Card>
  )
}
