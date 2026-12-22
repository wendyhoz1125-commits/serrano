"use client"

import { useState } from "react"

import Link from "@/components/site/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { hora12, nombreDia, type Visita } from "@/lib/agenda"
import { avisarSiSeLibera, quiereAvisoLibera } from "@/lib/negociacion"

function Marco({
  titulo,
  texto,
  children,
}: {
  titulo: string
  texto: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-4">
      <div
        role="note"
        className="flex flex-col gap-1 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5"
      >
        <b>{titulo}</b>
        <span className="text-[14px]">{texto}</span>
      </div>
      {children}
    </div>
  )
}

const ancho = (variant: "default" | "outline") =>
  buttonVariants({ variant, className: "w-full" })

/** Es una publicación de la misma cuenta: no se visita ni se oferta. */
export function FichaPropia({ proyecto }: { proyecto: boolean }) {
  return (
    <Marco
      titulo={proyecto ? "Es tu proyecto" : "Es tu inmueble"}
      texto="Así lo ven los compradores. Las visitas y las ofertas te llegan a tu cuenta."
    >
      <Link href="/plataforma/vender" className={ancho("default")}>
        Ver mis inmuebles
      </Link>
    </Marco>
  )
}

/** Ya pagaron el apartado: no recibe visitas ni ofertas mientras tanto. */
export function FichaApartada({ id }: { id: string }) {
  const [avisado, setAvisado] = useState(() => quiereAvisoLibera(id))
  return (
    <Marco
      titulo="Este inmueble está apartado"
      texto="Un comprador ya pagó el apartado. No recibe visitas ni ofertas mientras tanto."
    >
      {avisado ? (
        <b role="status" className="text-success">
          Listo: te avisamos si se libera.
        </b>
      ) : (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => {
            avisarSiSeLibera(id)
            setAvisado(true)
          }}
        >
          Avisarme si se libera
        </Button>
      )}
      <Link href="/ventas" className={ancho("default")}>
        Ver otros inmuebles
      </Link>
    </Marco>
  )
}

/** El apartado lo pagó la misma cuenta: la ficha lleva a su compra. */
export function FichaMiCompra({ ofertaId }: { ofertaId: string }) {
  return (
    <Marco
      titulo="Tú apartaste este inmueble"
      texto="Ya no recibe visitas ni ofertas de otras personas. Sigue los pasos de tu compra."
    >
      <Link
        href={`/plataforma/mis-ofertas/${ofertaId}`}
        className={ancho("default")}
      >
        Ver mi compra
      </Link>
    </Marco>
  )
}

/** Ya hay una visita abierta a este inmueble. */
export function VisitaAbierta({ v }: { v: Visita }) {
  return (
    <Marco
      titulo={
        v.estado === "confirmada"
          ? "Tu visita está confirmada"
          : "Ya pediste una visita"
      }
      texto={`${nombreDia(v.dia).replace(/^./, (c) => c.toUpperCase())}, ${hora12(v.hora)} Solo puede haber una visita abierta por inmueble.`}
    >
      <Link
        href={
          v.detalle
            ? `/plataforma/agenda/visitas/${v.detalle}`
            : "/plataforma/agenda"
        }
        className={ancho("default")}
      >
        Ver mi visita
      </Link>
    </Marco>
  )
}
