import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { BedDouble, Bath, Car, Ruler } from "lucide-react"

import { PropertyCard } from "@/components/site/cards"
import {
  CheckList,
  Container,
  FinanceInsuranceCtas,
  SectionHead,
  StatCard,
} from "@/components/site/blocks"
import {
  AccountAside,
  GastosEscrituras,
  BackBar,
  Gallery,
  Where,
} from "@/components/site/detail-parts"
import { LocationMap } from "@/components/site/map-panel"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { formatCOP } from "@/lib/format"
import { getProperty, properties } from "@/lib/data"
import Link from "@/components/site/link"

export function generateStaticParams() {
  return properties.map((p) => ({ id: p.id }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const p = getProperty(id)
  return { title: p?.name ?? "Inmueble", description: p?.description }
}

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const p = getProperty(id)
  if (!p) notFound()

  /* Otras opciones: del mismo tipo (usados con usados, nuevos con nuevos). */
  const others = properties
    .filter((x) => x.id !== p.id && x.type === p.type)
    .slice(0, 3)
  const tipo = p.type === "Usado" ? "usado" : "nuevo"

  return (
    <Container className="flex flex-col gap-8 pt-6 pb-4">
      <BackBar
        href="/ventas"
        label="Volver a los resultados"
        crumbs={`Ventas › ${p.city.split(",")[0]} › ${p.name}`}
      />
      <Gallery tone={p.tone} name={p.name} />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_440px]">
        <div className="flex min-w-0 flex-col gap-8">
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={p.type === "Nuevo" ? "brand" : "secondary"}>
                {p.type}
              </Badge>
              {p.featured && <Badge variant="info">Destacado</Badge>}
              <span className="ml-2 text-muted-foreground">
                Código {p.code}
              </span>
            </div>
            <h1 className="text-[clamp(29px,3.6vw,38px)]">{p.name}</h1>
            <Where>{p.address}</Where>
          </div>

          <div className="flex flex-wrap gap-4">
            <StatCard
              icon={<Ruler aria-hidden strokeWidth={1.8} />}
              label="Área"
              value={`${p.area} m²`}
            />
            <StatCard
              icon={<BedDouble aria-hidden strokeWidth={1.8} />}
              label="Habitaciones"
              value={String(p.beds)}
            />
            <StatCard
              icon={<Bath aria-hidden strokeWidth={1.8} />}
              label="Baños"
              value={String(p.baths)}
            />
            <StatCard
              icon={<Car aria-hidden strokeWidth={1.8} />}
              label="Parqueaderos"
              value={String(p.parking)}
            />
          </div>

          <section className="flex flex-col gap-3">
            <h2 className="text-[28px]">Descripción</h2>
            <p className="max-w-[72ch] text-lg">{p.description}</p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-[28px]">Características</h2>
            <CheckList items={p.features} cols={2} />
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="text-[28px]">Ubicación</h2>
            <LocationMap label={p.name} />
            <CheckList
              items={p.nearby}
              cols={2}
              markClassName="text-foreground"
            />
          </section>
        </div>

        <AccountAside
          priceLabel="Precio"
          price={formatCOP(p.price)}
          offerHref={`/plataforma/oferta/${p.id}`}
          visitHref={`/plataforma/visita/${p.id}`}
          agendaId={p.id}
        />
      </div>

      <div className="mt-10">
        <GastosEscrituras price={p.price} />
      </div>

      <div className="mt-6">
        <FinanceInsuranceCtas />
      </div>

      <section className="mt-6">
        <SectionHead
          eyebrow="Más opciones"
          title={`Otros inmuebles ${p.type === "Usado" ? "usados" : "nuevos"} que podrían interesarte`}
          action={
            <Link
              href={`/ventas?tipo=${tipo}`}
              className={buttonVariants({ variant: "outline" })}
            >
              Ver todos
            </Link>
          }
          className="mb-6"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((o) => (
            <PropertyCard key={o.id} p={o} />
          ))}
        </div>
      </section>
    </Container>
  )
}
