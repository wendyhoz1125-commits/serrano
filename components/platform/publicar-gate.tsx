"use client"

import { useSearchParams } from "next/navigation"
import { Suspense, useState } from "react"

import { BackLink, PageHead, Rows } from "@/components/platform/parts"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Link from "@/components/site/link"
import { useTipoCliente } from "@/lib/session"

type Props = {
  children: React.ReactNode
  /** Los proyectos solo los publica una cuenta de constructora. */
  soloConstructora?: boolean
}

/**
 * Sin contrato, comisiones y zonas configurados no se puede publicar (flujo 13). Demostración: con
 * `?sinconfig` en la dirección se ve la pantalla de «Volvemos pronto»; se reemplaza por la
 * configuración real del administrador cuando exista el servidor.
 */
function Puerta({ children, soloConstructora }: Props) {
  const bloqueado = useSearchParams().has("sinconfig")
  const tipo = useTipoCliente()
  const [avisar, setAvisar] = useState(false)
  if (!bloqueado && soloConstructora && tipo !== "constructora")
    return (
      <>
        <PageHead
          title="Solo las constructoras publican proyectos"
          subtitle="Tu cuenta es de propietario"
          actions={
            <BackLink href="/plataforma/vender">
              Mis inmuebles y proyectos
            </BackLink>
          }
        />
        <Card className="max-w-[720px] gap-4">
          <h2 className="text-[22px]">Publica tu inmueble</h2>
          <p>
            Con tu cuenta publicas los inmuebles que están a tu nombre. Si
            representas a una constructora, crea una cuenta de constructora con
            los datos de la empresa.
          </p>
          <div className="flex flex-wrap gap-3 max-sm:flex-col">
            <Link href="/plataforma/publicar" className={buttonVariants()}>
              Publicar inmueble
            </Link>
            <ContactAdvisorButton />
          </div>
        </Card>
      </>
    )
  if (!bloqueado) return <>{children}</>
  return (
    <>
      <PageHead
        title="Publicar no está disponible todavía"
        subtitle="Estamos terminando de configurar la plataforma"
        actions={<BackLink href="/plataforma">Inicio</BackLink>}
      />
      <Card className="max-w-[720px] gap-4">
        <h2 className="text-[22px]">Volvemos pronto</h2>
        <p>
          Falta terminar el contrato, las comisiones o las zonas. Mientras tanto
          puedes buscar inmuebles y guardar favoritos. Te avisamos por correo
          apenas se pueda publicar.
        </p>
        <Rows
          items={[
            ["Tu cuenta", "Activa"],
            ["Publicar", "No disponible"],
            ["Buscar y ofertar", "Disponible"],
          ]}
        />
        {avisar && (
          <p role="status" className="font-semibold">
            Listo: te avisamos al correo de tu cuenta.
          </p>
        )}
        <div className="flex flex-wrap gap-3 max-sm:flex-col">
          <Button disabled={avisar} onClick={() => setAvisar(true)}>
            Avísame cuando esté listo
          </Button>
          <Link
            href="/plataforma/ventas"
            className={buttonVariants({ variant: "outline" })}
          >
            Buscar inmuebles
          </Link>
          <ContactAdvisorButton />
        </div>
      </Card>
    </>
  )
}

export function PublicarGate({ children, soloConstructora }: Props) {
  return (
    <Suspense fallback={null}>
      <Puerta soloConstructora={soloConstructora}>{children}</Puerta>
    </Suspense>
  )
}
