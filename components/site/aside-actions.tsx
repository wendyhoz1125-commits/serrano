"use client"

import Link from "@/components/site/link"

import { buttonVariants } from "@/components/ui/button"
import { AgendaRapida } from "@/components/site/agenda-rapida"
import { CardContent, CardFooter } from "@/components/ui/card"
import { useNombre } from "@/lib/session"
import { cn } from "@/lib/utils"

/** Acciones de la tarjeta lateral de una ficha: con sesión se puede ofertar; sin sesión se pide la cuenta. */
export function AsideActions({
  offerHref,
  visitHref,
  agendaId,
}: {
  offerHref?: string
  visitHref?: string
  /** Sin sesión, en lugar de pedir la cuenta se muestra el formulario corto para agendar la visita. */
  agendaId?: string
}) {
  const nombre = useNombre()

  if (nombre && offerHref) {
    return (
      <>
        <CardContent>
          <Link href={offerHref} className={cn(buttonVariants(), "w-full")}>
            Hacer una oferta
          </Link>
        </CardContent>
        <hr className="border-border" />
        {agendaId && (
          <>
            <CardContent>
              <AgendaRapida id={agendaId} destino={visitHref} />
            </CardContent>
            <hr className="border-border" />
          </>
        )}
        <CardFooter className="flex-col items-start gap-2">
          <h3 className="text-2xl">Así es la negociación</h3>
          <p>1. Haces tu oferta desde tu cuenta.</p>
          <p>2. El vendedor responde ahí mismo.</p>
          <p>3. Acuerdan, apartas con el 1 % y firman la promesa.</p>
        </CardFooter>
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
