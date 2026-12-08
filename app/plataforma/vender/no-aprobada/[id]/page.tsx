import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import {
  BackLink,
  Banner,
  Note,
  PageHead,
  Timeline,
} from "@/components/platform/parts"
import Link from "@/components/site/link"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import { publicacionesNoAprobadas } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Publicación no aprobada" }

export function generateStaticParams() {
  return publicacionesNoAprobadas.map((p) => ({ id: p.id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const p = publicacionesNoAprobadas.find((x) => x.id === id)
  if (!p) notFound()

  return (
    <>
      <PageHead
        title={p.nombre}
        subtitle={`${p.ciudad} · ${formatCOP(p.precio)}`}
        actions={
          <>
            <Badge variant="secondary">Rechazado</Badge>
            <BackLink href="/plataforma/vender">Mis inmuebles</BackLink>
          </>
        }
      />
      <Banner tone="warn" title="No pudimos publicar tu inmueble">
        Motivo: {p.motivo}. Esta publicación quedó cerrada.
      </Banner>
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-muted px-4 py-3.5">
            <b>Mensaje de Serrano</b>
            <p className="text-[14px]">“{p.mensaje}”</p>
          </div>
          <Note title="Puedes enviar una publicación nueva">
            Revisa los 5 documentos antes de enviarla. Si crees que fue un
            error, escríbenos.
          </Note>
          <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
            <Link href="/plataforma/publicar" className={buttonVariants()}>
              Publicar de nuevo
            </Link>
            <ContactAdvisorButton />
          </div>
        </Card>
        <aside className="flex flex-col gap-5">
          <Card className="gap-3 p-5">
            <h3 className="text-xl">Estado</h3>
            <Timeline
              items={[
                {
                  state: "done",
                  title: "Enviado a revisión",
                  text: p.enviada,
                },
                { state: "alert", title: "Rechazado", text: p.cerrada },
                {
                  state: "todo",
                  title: "Firma de contrato",
                  text: "No aplica",
                },
                { state: "todo", title: "Publicado", text: "No aplica" },
              ]}
            />
          </Card>
        </aside>
      </div>
    </>
  )
}
