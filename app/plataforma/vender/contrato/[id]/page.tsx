import type { Metadata } from "next"
import Link from "@/components/site/link"
import { notFound } from "next/navigation"
import { FileText, ShieldCheck } from "lucide-react"

import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import {
  Avatar,
  BackLink,
  Banner,
  PageHead,
  Timeline,
} from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import { getPublicacion, publicaciones } from "@/lib/ofertas"

export const metadata: Metadata = { title: "Firmar contrato" }

export function generateStaticParams() {
  return publicaciones
    .filter((p) => p.estado === "Firma de contrato")
    .map((p) => ({ id: p.id }))
}

const firmantes = [
  {
    ini: "CR",
    nombre: "Camila Rodríguez",
    rol: "Vendedora · tú",
    cuando: "Falta tu firma",
    variante: "brand",
    texto: "Pendiente",
  },
  {
    ini: "SI",
    nombre: "Serrano Inmobiliaria",
    rol: "Corredor",
    cuando: "Firma después de ti",
    variante: "secondary",
    texto: "En espera",
  },
] as const

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const p = getPublicacion(id)
  if (!p || p.estado !== "Firma de contrato") notFound()
  const proyecto = p.tipo === "proyecto"

  return (
    <>
      <PageHead
        title="Firmar contrato"
        subtitle={`Contrato de corretaje · ${p.nombre}`}
        actions={
          <>
            <Badge variant="info">Contrato</Badge>
            <BackLink href="/plataforma/vender">
              Mis inmuebles y proyectos
            </BackLink>
          </>
        }
      />

      <Banner tone="info" title="La publicamos después de tu firma">
        Serrano ya revisó {proyecto ? "tu proyecto" : "tu inmueble"}. Firma el
        contrato; después lo publicamos y te avisamos.
      </Banner>

      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="gap-5">
          <div>
            <h2 className="text-2xl">Contrato de corretaje</h2>
            <p className="text-[14px]">
              Es el acuerdo con Serrano para ofrecer{" "}
              {proyecto ? "el proyecto" : "el inmueble"} en la web y acompañarte
              hasta la venta. Se firma de forma digital.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 border-y border-border py-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent">
              <FileText aria-hidden className="size-5" />
            </span>
            <div className="flex min-w-40 flex-1 flex-col">
              <b>Contrato de corretaje.pdf</b>
              <span className="text-[14px] text-muted-foreground">
                6 páginas · preparado por el asesor de Serrano
              </span>
            </div>
            <Button variant="outline" size="sm">
              Ver documento
            </Button>
          </div>

          <div className="flex flex-col gap-2.5">
            <b>Quiénes firman</b>
            {firmantes.map((f) => (
              <div
                key={f.ini}
                className="flex items-center gap-3.5 rounded-xl border border-border px-4 py-3"
              >
                <Avatar initials={f.ini} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <b>{f.nombre}</b>
                  <span className="text-[14px] text-muted-foreground">
                    {f.rol}
                  </span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge variant={f.variante}>{f.texto}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {f.cuando}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div
            role="note"
            className="flex gap-3 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5"
          >
            <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <b>Firmas en un sitio seguro</b>
              <span className="text-[14px]">
                Te llevamos a la página del proveedor de firma electrónica. Al
                terminar, vuelves aquí y el contrato queda guardado en tu
                cuenta.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <ContactAdvisorButton />
            <Link href="/plataforma/vender" className={buttonVariants()}>
              Firmar contrato
            </Link>
          </div>
        </Card>

        <aside className="flex flex-col gap-5">
          <Card className="gap-1 p-5">
            <h3 className="text-xl">{p.nombre}</h3>
            <span className="text-muted-foreground">{p.ciudad}</span>
            <span>
              {p.precioDesde ? "Desde " : "Precio "}
              {formatCOP(p.precio)}
            </span>
          </Card>
          <Card className="gap-3 p-5">
            <h3 className="text-xl">Cómo se firma</h3>
            <Timeline
              items={[
                {
                  state: "now",
                  title: "Revisa el contrato",
                  text: "Léelo completo antes de firmar",
                },
                {
                  state: "todo",
                  title: "Firma",
                  text: "Verificas tu identidad y firmas con un código al celular",
                },
                {
                  state: "todo",
                  title: "La publicamos",
                  text: "Después de tu firma; te avisamos",
                },
              ]}
            />
          </Card>
        </aside>
      </div>
    </>
  )
}
