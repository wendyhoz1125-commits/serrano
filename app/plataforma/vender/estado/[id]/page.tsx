import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Check, Lock } from "lucide-react"

import { Photo } from "@/components/photo"
import { ContactAdvisorButton } from "@/components/platform/contact-advisor-button"
import { BackLink, PageHead } from "@/components/platform/parts"
import Link from "@/components/site/link"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import {
  estadoPublicacion,
  getPublicacion,
  publicaciones,
  type Publicacion,
} from "@/lib/ofertas"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Estado de la publicación" }

export function generateStaticParams() {
  // La rechazada tiene su propia pantalla (vender/no-aprobada).
  return publicaciones
    .filter((p) => p.estado !== "Rechazado")
    .map((p) => ({ id: p.id }))
}

type Seccion = { titulo: string; items: [string, string][] }

/** Datos de ejemplo, en el mismo orden de los pasos del asistente. Solo se muestran: nada se edita aquí. */
function secciones(p: Publicacion): Seccion[] {
  if (p.tipo === "proyecto") {
    return [
      {
        titulo: "Proyecto",
        items: [
          ["Nombre", p.nombre],
          ["Constructora", "Constructora Prisma"],
          ["Etapa", "Sobre planos"],
          ["Entrega", "Diciembre de 2027"],
          ["Ciudad", p.ciudad.split(",")[0]],
          ["Torres y pisos", "2 torres · 12 pisos"],
        ],
      },
      {
        titulo: "Tipologías y precios",
        items: [
          ["Tipologías", "3"],
          ["Inmuebles en total", "94"],
          ["Precio desde", formatCOP(p.precio)],
          ["Separación", formatCOP(5_000_000)],
          ["Cuota inicial", "30 %"],
          ["Cuotas durante la obra", "24"],
        ],
      },
      {
        titulo: "Contacto y representante",
        items: [
          ["Contacto", "Camila Rodríguez"],
          ["Teléfono", "300 123 4567"],
          ["Representante legal", "Tú"],
        ],
      },
      {
        titulo: "Documentos y fotografías",
        items: [
          ["Documentos", "8 de 8 subidos"],
          ["Fotografías", "12 subidas"],
        ],
      },
    ]
  }
  const tipo = p.nombre.split(" ")[0]
  const barrio = p.nombre.includes(" en ")
    ? p.nombre.split(" en ").slice(1).join(" en ")
    : p.nombre
  return [
    {
      titulo: "Inmueble",
      items: [
        ["Tipo", tipo],
        ["Ciudad", p.ciudad.split(",")[0]],
        ["Barrio", barrio],
        ["Área construida", "120 m²"],
        ["Habitaciones", "3"],
        ["Baños", "2"],
        ["Parqueaderos", "2"],
        ["Año de construcción", "2015"],
      ],
    },
    {
      titulo: "Precio y disponibilidad",
      items: [
        ["Precio de venta", formatCOP(p.precio)],
        ["Administración", formatCOP(420_000)],
        ["Situación", "Libre de deuda"],
        ["Disponibilidad", "Habitado por el propietario"],
      ],
    },
    {
      titulo: "Contacto y propietario",
      items: [
        ["Contacto", "Camila Rodríguez"],
        ["Teléfono", "300 123 4567"],
        ["Propietario", "Tú"],
      ],
    },
    {
      titulo: "Documentos y fotografías",
      items: [
        ["Documentos", "5 de 5 subidos"],
        ["Fotografías", "8 subidas"],
      ],
    },
  ]
}

const etapas = [
  ["Enviado", "Tu publicación llegó a Serrano"],
  ["Revisión", "Tarda de 1 a 2 días hábiles"],
  ["Firma de contrato", "Firmas el contrato con Serrano"],
  ["Publicado", "La publicamos después de tu firma"],
] as const

/** Cuántas etapas están hechas según el estado. */
const hechas: Record<Publicacion["estado"], number> = {
  Borrador: 0,
  "En revisión": 1,
  Rechazado: 1,
  "Firma de contrato": 2,
  "Cambios solicitados": 1,
  Oculta: 3,
  Publicado: 3,
  Retirada: 3,
  Vencida: 3,
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const p = getPublicacion(id)
  if (!p) notFound()

  const proyecto = p.tipo === "proyecto"
  const n = hechas[p.estado]
  const enRevision = p.estado === "En revisión"
  const enFirma = p.estado === "Firma de contrato"

  return (
    <>
      <PageHead
        title={proyecto ? "Estado del proyecto" : "Estado del inmueble"}
        subtitle="Aquí ves lo que enviaste y en qué va la revisión. No se puede editar desde esta pantalla."
        actions={
          <BackLink href="/plataforma/vender">
            Mis inmuebles y proyectos
          </BackLink>
        }
      />

      <Card className="flex-row items-center gap-5 p-5">
        <div className="relative size-[88px] shrink-0 overflow-hidden rounded-xl">
          <Photo tone={p.tone} label={p.nombre} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl">{p.nombre}</h2>
            <Badge variant={p.estado === "Publicado" ? "success" : "info"}>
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
          {secciones(p).map((s) => (
            <Card key={s.titulo} className="gap-4">
              <h3 className="text-xl">{s.titulo}</h3>
              <dl className="grid gap-x-5 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
                {s.items.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          ))}
        </div>

        <aside className="flex flex-col gap-5 lg:sticky lg:top-6">
          <Card>
            <h3 className="text-xl">Estado</h3>
            <ol aria-label="Estado de la publicación" className="flex flex-col">
              {etapas.map(([t, d], k) => {
                const done = k < n
                const now = k === n
                return (
                  <li
                    key={t}
                    aria-current={now ? "step" : undefined}
                    className="relative flex gap-4 pb-6 last:pb-0"
                  >
                    {k < etapas.length - 1 && (
                      <span
                        aria-hidden
                        className={cn(
                          "absolute top-10 bottom-0.5 left-[18px] w-[3px] rounded bg-border",
                          done && "bg-success"
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        "z-10 flex size-[38px] shrink-0 items-center justify-center rounded-full border-[2.5px] border-border bg-background font-bold text-secondary",
                        done && "border-success bg-success text-background",
                        now &&
                          "border-primary bg-primary text-primary-foreground shadow-[0_0_0_6px_rgb(26_28_30/0.12)]"
                      )}
                    >
                      {done ? (
                        <Check aria-hidden className="size-4" strokeWidth={3} />
                      ) : (
                        k + 1
                      )}
                    </span>
                    <div className="flex flex-col gap-0.5 pt-1.5">
                      <b
                        className={cn(!done && !now && "text-muted-foreground")}
                      >
                        {t}
                      </b>
                      <span className="text-muted-foreground">
                        {t === "Publicado" && n >= 3 ? "Aparece en la web" : d}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ol>
          </Card>

          <div
            role="note"
            className="flex gap-3 rounded-lg border-l-4 border-primary bg-accent px-4 py-3.5"
          >
            <Lock aria-hidden className="mt-0.5 size-5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <b>Solo lectura</b>
              <span className="text-[14px]">
                {enRevision
                  ? "Mientras Serrano revisa no se puede cambiar nada. Si necesita ajustes, te los pide aquí."
                  : enFirma
                    ? "Serrano ya revisó todo. Falta tu firma en el contrato: la publicamos después. Un asesor te acompaña."
                    : "Para cambiar algo, usa Editar en Mis inmuebles y proyectos."}
              </span>
            </div>
          </div>

          {enFirma && (
            <Link
              href={`/plataforma/vender/contrato/${p.id}`}
              className={buttonVariants({ className: "w-full" })}
            >
              Firmar contrato
            </Link>
          )}
          <ContactAdvisorButton />
        </aside>
      </div>
    </>
  )
}
