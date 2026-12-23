"use client"

import Link from "@/components/site/link"

import { buttonVariants } from "@/components/ui/button"
import { AgendaRapida } from "@/components/site/agenda-rapida"
import { CardContent, CardFooter } from "@/components/ui/card"
import {
  FichaApartada,
  FichaMiCompra,
  FichaPropia,
  VisitaAbierta,
} from "@/components/site/estado-ficha"
import { visitaAbierta } from "@/lib/agenda"
import { bloqueoOferta, estaApartado } from "@/lib/negociacion"
import { getOfertable, misOfertas } from "@/lib/ofertas"
import { useNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

/** Acciones de la tarjeta lateral de una ficha: con sesión se puede ofertar; sin sesión se pide la cuenta. */
export function AsideActions({
  offerHref,
  visitHref,
  agendaId,
  offerLabel = "Hacer una oferta",
}: {
  offerHref?: string
  offerLabel?: string
  visitHref?: string
  /** Sin sesión, en lugar de pedir la cuenta se muestra el formulario corto para agendar la visita. */
  agendaId?: string
}) {
  const nombre = useNombre()

  /* El apartado se dice con o sin sesión; lo propio, solo con ella. */
  if (agendaId && estaApartado(agendaId)) {
    const mia = nombre
      ? misOfertas.find((o) => o.ofertableId === agendaId && o.apartadoPagado)
      : undefined
    return mia ? (
      <FichaMiCompra ofertaId={mia.id} />
    ) : (
      <FichaApartada id={agendaId} />
    )
  }

  if (nombre && offerHref) {
    const bloqueo = agendaId ? bloqueoOferta(agendaId) : null
    const visita = agendaId ? visitaAbierta(agendaId) : undefined
    const proyecto = !!agendaId && getOfertable(agendaId)?.kind === "proyecto"
    if (bloqueo === "propio") return <FichaPropia proyecto={proyecto} />
    if (bloqueo === "abierta")
      return (
        <>
          {visita ? (
            <VisitaAbierta v={visita} />
          ) : (
            <AgendaRapida id={agendaId!} destino={visitHref} />
          )}
          <Link
            href="/plataforma/mis-ofertas"
            className={cn(buttonVariants({ variant: "outline" }), "w-full")}
          >
            Ver mi oferta
          </Link>
        </>
      )
    return (
      <>
        {visita ? (
          <VisitaAbierta v={visita} />
        ) : (
          agendaId && <AgendaRapida id={agendaId} destino={visitHref} />
        )}
        {proyecto && (
          <div className="border-t border-border pt-4">
            <h3 className="text-2xl">¿Ya quieres comprar?</h3>
            <p className="mt-1 text-muted-foreground">
              Elige tu apartamento y sepáralo, u ofrece otro precio.
            </p>
          </div>
        )}
        <Link
          href={offerHref}
          className={cn(
            buttonVariants({ variant: agendaId ? "outline" : "default" }),
            "w-full"
          )}
        >
          {offerLabel}
        </Link>
      </>
    )
  }

  if (agendaId) return <AgendaRapida id={agendaId} />

  return (
    <>
      <div
        role="note"
        className="flex flex-col gap-2 rounded-lg border-2 border-silver bg-accent px-5 py-[18px]"
      >
        <b className="font-heading text-xl leading-tight">
          Para continuar necesitas tu cuenta
        </b>
        <span>
          Crea tu cuenta o inicia sesión para agendar una visita o hacer una
          oferta.
        </span>
      </div>
      <CardContent>
        <Link href="/acceso" className={cn(buttonVariants(), "w-full")}>
          Crear cuenta
        </Link>
        <Link
          href="/acceso?modo=login"
          className={cn(buttonVariants({ variant: "outline" }), "w-full")}
        >
          Iniciar sesión
        </Link>
      </CardContent>
      <hr className="border-border" />
      <CardFooter className="flex-col items-start gap-2">
        <h3 className="text-2xl">Con tu cuenta puedes</h3>
        <p>1. Agendar tu visita al día y hora que prefieras.</p>
        <p>2. Hacer tu oferta y seguir la negociación.</p>
        <p>3. Seguir tus visitas y ofertas desde tu cuenta.</p>
      </CardFooter>
    </>
  )
}
