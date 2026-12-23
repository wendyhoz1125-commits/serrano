"use client"

import { Lock } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

import { Photo } from "@/components/photo"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { EtapasPublicacion } from "@/components/platform/etapas-publicacion"
import { BackLink, Banner, PageHead } from "@/components/platform/parts"
import Link from "@/components/site/link"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { etapaPublicacion } from "@/lib/etapas"
import { formatCOP } from "@/lib/format"
import { estadoPublicacion } from "@/lib/ofertas"
import { rutaPub, usePublicacion, type Seccion } from "@/lib/publicaciones"

/** Lo que se envió y en qué va. Solo se muestra: nada se edita aquí. */
export function EstadoPublicacion({
  id,
  secciones,
}: {
  id: string
  /** Datos de ejemplo; las publicaciones nuevas traen los suyos. */
  secciones?: Seccion[]
}) {
  const { p, creada } = usePublicacion(id)
  const volver = (
    <BackLink href="/plataforma/vender">Mis inmuebles y proyectos</BackLink>
  )
  if (!p)
    return (
      <>
        <PageHead title="Estado de la publicación" actions={volver} />
        <Banner tone="info" title="No encontramos esta publicación">
          Puede que la hayas eliminado. Las demás siguen en Mis inmuebles y
          proyectos.
        </Banner>
      </>
    )
  const enFirma = p.estado === "Firma de contrato"
  const irAlContrato = enFirma || !!creada?.firmaVencida

  return (
    <>
      <PageHead
        title={
          p.tipo === "proyecto" ? "Estado del proyecto" : "Estado del inmueble"
        }
        subtitle="Aquí ves lo que enviaste y en qué va. No se puede editar desde esta pantalla."
        actions={volver}
      />

      <Card className="flex-row items-center gap-5 p-5">
        <div className="relative size-[88px] shrink-0 overflow-hidden rounded-xl">
          <Photo tone={p.tone} label={p.nombre} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl">{p.nombre}</h2>
            <Badge variant={estadoPublicacion[p.estado].variante}>
              {estadoPublicacion[p.estado].texto}
            </Badge>
          </div>
          <span className="text-muted-foreground">{p.ciudad}</span>
          <span>
            {p.precioDesde ? "Desde " : "Precio "}
            {formatCOP(p.precio)}
          </span>
        </div>
      </Card>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {(creada?.secciones ?? secciones ?? []).map((s) => (
            <Card key={s.titulo} className="gap-4">
              <h3 className="text-xl">{s.titulo}</h3>
              <dl className="grid gap-x-5 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
                {s.items.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-semibold">
                      {/* La exclusividad se puede cambiar al firmar. */}
                      {k === "Exclusividad" ? (p.exclusiva ? "Sí" : "No") : v}
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>
          ))}
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-6">
          <Card>
            <h3 className="text-xl">Etapas</h3>
            <EtapasPublicacion actual={etapaPublicacion(p.estado)} />
          </Card>

          <div
            role="note"
            className="flex gap-3 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5"
          >
            <Lock aria-hidden className="mt-0.5 size-5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <b>Solo lectura</b>
              <span className="text-[14px]">
                {p.estado === "En validación"
                  ? "Mientras validamos no se puede cambiar nada. Si falta algo, te decimos qué corregir."
                  : enFirma
                    ? creada?.firmaste
                      ? "Ya firmaste. Se publica cuando firmen los demás dueños."
                      : "Todo pasó la validación. Firma el contrato y queda publicado."
                    : "Para cambiar algo, usa Editar en Mis inmuebles y proyectos."}
              </span>
            </div>
          </div>

          {irAlContrato && (
            <Link
              href={rutaPub("contrato", p.id)}
              className={buttonVariants({ className: "w-full" })}
            >
              {creada?.firmaste || creada?.firmaVencida
                ? "Ver el contrato"
                : "Firmar contrato"}
            </Link>
          )}
          <ContactAdvisorButton />
        </aside>
      </div>
    </>
  )
}

function DeLaRuta() {
  return <EstadoPublicacion id={useSearchParams().get("id") ?? ""} />
}

/** Estado de una publicación hecha en este navegador: el número va en la dirección. */
export function EstadoCreada() {
  return (
    <Suspense fallback={null}>
      <DeLaRuta />
    </Suspense>
  )
}
