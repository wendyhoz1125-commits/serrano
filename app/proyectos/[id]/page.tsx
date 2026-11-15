import type { Metadata } from "next"
import Link from "@/components/site/link"
import { notFound } from "next/navigation"
import { Building2, Calendar, LayoutGrid, Ruler } from "lucide-react"

import { ProjectCard } from "@/components/site/cards"
import {
  CheckList,
  Container,
  FinanceInsuranceCtas,
  SectionHead,
  StatCard,
} from "@/components/site/blocks"
import {
  AccountAside,
  BackBar,
  Gallery,
  Where,
} from "@/components/site/detail-parts"
import { TypologyActions } from "@/components/site/project-media"
import { LocationMap } from "@/components/site/map-panel"
import { PaymentSimulator } from "@/components/site/payment-simulator"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatCOP } from "@/lib/format"
import { getProject, projects } from "@/lib/data"
import { Meta } from "@/components/site/cards"

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const p = getProject(id)
  return { title: p?.name ?? "Proyecto", description: p?.description }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const p = getProject(id)
  if (!p) notFound()

  const others = projects.filter((x) => x.id !== p.id).slice(0, 3)
  const delivery = p.delivery.replace("Entrega ", "")

  return (
    <Container className="flex flex-col gap-8 pt-6 pb-4">
      <BackBar
        href="/proyectos"
        label="Volver a proyectos"
        crumbs={`Proyectos › ${p.city.split(",")[0]} › ${p.name}`}
      />

      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="success">{p.stage}</Badge>
            <Badge variant="secondary">{p.developer}</Badge>
          </div>
          <h1 className="text-[clamp(29px,3.6vw,38px)]">{p.name}</h1>
          <Where>{p.address}</Where>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-muted-foreground">Precio desde</span>
          <span className="text-[28px] leading-tight font-bold">
            {formatCOP(p.priceFrom)}
          </span>
        </div>
      </div>

      <Gallery tone={p.tone} name={p.name} more={9} />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_440px]">
        <div className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-wrap gap-4">
            <StatCard
              icon={<Calendar aria-hidden strokeWidth={1.8} />}
              label="Entrega"
              value={delivery}
            />
            <StatCard
              icon={<Building2 aria-hidden strokeWidth={1.8} />}
              label="Torres"
              value={String(p.towers)}
            />
            <StatCard
              icon={<LayoutGrid aria-hidden strokeWidth={1.8} />}
              label="Tipologías"
              value={String(p.typologies.length)}
            />
            <StatCard
              icon={<Ruler aria-hidden strokeWidth={1.8} />}
              label="Área"
              value={p.areaRange}
            />
          </div>

          <section className="flex flex-col gap-3">
            <h2 className="text-[28px]">Sobre el proyecto</h2>
            <p className="max-w-[72ch] text-lg">{p.description}</p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-[28px]">Zonas comunes</h2>
            <CheckList items={p.amenities} cols={2} />
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-[28px]">Tipologías</h2>
            {p.typologies.map((t) => (
              <Card key={t.name} className="gap-3 p-6">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                  <h3 className="text-2xl">
                    {t.name} · {t.area} m²
                  </h3>
                  <div className="flex flex-col">
                    <span className="text-muted-foreground">Desde</span>
                    <span className="text-2xl leading-tight font-bold">
                      {formatCOP(t.price)}
                    </span>
                  </div>
                </div>
                <p>{t.description}</p>
                <Meta
                  items={[`${t.area} m²`, `${t.beds} hab.`, `${t.baths} baños`]}
                />
                <TypologyActions
                  project={p.name}
                  typologies={p.typologies}
                  index={p.typologies.indexOf(t)}
                />
              </Card>
            ))}
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-[28px]">Ubicación y sala de ventas</h2>
            <LocationMap label={p.name} />
            <CheckList
              cols={2}
              markClassName="text-foreground"
              items={[
                `Proyecto: ${p.address.split(",")[0]}`,
                "Sala de ventas: Carrera 29 #45-45, Bucaramanga",
                "Lunes a domingo, de 10:00 a. m. a 6:00 p. m.",
              ]}
            />
          </section>
        </div>

        <AccountAside
          title="Simula tu plan de pagos"
          subtitle="Mueve los controles para ver tu cuota."
          offerHref={`/plataforma/oferta/${p.id}`}
          visitHref={`/plataforma/visita/${p.id}`}
        >
          <PaymentSimulator price={p.priceFrom} />
        </AccountAside>
      </div>

      <div className="mt-6">
        <FinanceInsuranceCtas />
      </div>

      <section className="mt-6">
        <SectionHead
          eyebrow="Más proyectos"
          title="Otros proyectos que podrían interesarte"
          action={
            <Link
              href="/proyectos"
              className={buttonVariants({ variant: "outline" })}
            >
              Ver todos
            </Link>
          }
          className="mb-6"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((o) => (
            <ProjectCard key={o.id} p={o} />
          ))}
        </div>
      </section>
    </Container>
  )
}
