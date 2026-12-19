import Image from "next/image"
import Link from "next/link"
import { Check } from "lucide-react"

import { Carousel } from "@/components/site/carousel"
import { Faq } from "@/components/site/faq"
import { HomeSearch } from "@/components/site/home-search"
import { ProjectCard, PropertyCard } from "@/components/site/cards"
import {
  Container,
  darkGradient,
  Eyebrow,
  SectionHead,
} from "@/components/site/blocks"
import { buttonVariants } from "@/components/ui/button"
import { projects, properties } from "@/lib/data"
import { cn } from "@/lib/utils"

const stats = [
  ["1.200+", "Inmuebles publicados"],
  ["3.500+", "Visitas agendadas"],
  ["85+", "Proyectos de constructoras"],
  ["15", "Años de experiencia"],
]

const steps = [
  ["1", "Regístrate", "Crea tu cuenta una sola vez. Sirve para comprar y para vender."],
  ["2", "Elige", "Comprar, vender o ambas. Tú decides qué hacer y cuándo."],
  ["3", "Hazlo desde tu cuenta", "Visitas, ofertas, fotos y publicación, todo en un solo lugar."],
]

const creditSteps = [
  ["1", "Simula", "Calcula tu cuota con el valor del inmueble y el plazo que prefieras."],
  ["2", "Sube tus documentos", "Adjúntalos desde tu cuenta, sin desplazarte."],
  ["3", "Sigue tu solicitud", "Consulta el estado en línea cuando quieras."],
]

const insurancePoints = [
  ["Compara y elige tu cobertura", "Revisa las opciones y escoge la que se ajusta a tu inmueble."],
  ["Contrata en línea, sin papeleo", "Haz todo el proceso desde tu cuenta."],
  ["Descarga tu póliza y revisa tus pagos", "Consúltalos cuando los necesites."],
]

const faq: [string, string][] = [
  [
    "¿Necesito una cuenta para ver los inmuebles?",
    "No. Puedes explorar inmuebles y proyectos sin cuenta. Para agendar una visita, negociar o guardar favoritos, inicia sesión.",
  ],
  [
    "¿Cómo agendo una visita?",
    "Inicia sesión, abre la ficha del inmueble o del proyecto y elige la opción para agendar tu visita.",
  ],
  [
    "¿Puedo publicar mi propio inmueble?",
    "Sí. Desde tu cuenta cargas los datos y las fotos y lo publicas. La misma cuenta sirve para comprar y para vender.",
  ],
  [
    "¿Qué diferencia hay entre Ventas y Proyectos?",
    "En Ventas encuentras inmuebles disponibles para comprar. En Proyectos ves obras de constructoras, con sus planos, precios y fechas de entrega.",
  ],
  [
    "¿Cómo contrato un seguro para mi inmueble?",
    "Compara las coberturas, contrata en línea desde tu cuenta y descarga allí tu póliza cuando la necesites.",
  ],
]

export default function Home() {
  return (
    <>
      {/* Héroe */}
      <Container className="pt-6">
        <section className="on-dark relative isolate overflow-hidden rounded-xl bg-primary text-white">
          <Image
            src="/fotos/hero-torres.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="hero-bg object-cover object-[center_35%] grayscale"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(26_28_30/0.95)_0%,rgb(26_28_30/0.85)_45%,rgb(26_28_30/0.25)_100%)]" />
          <div className="hero-enter relative flex max-w-[820px] flex-col items-start gap-7 px-6 pt-20 pb-44 md:px-20 md:pt-24">
            <Eyebrow className="text-[#e3e6e9]">Tú decides cada paso</Eyebrow>
            <h1 className="text-[clamp(31px,4.3vw,50px)] leading-[1.08] text-white">
              Tu próximo inmueble, a tu ritmo y bajo tu control.
            </h1>
            <p className="max-w-[640px] text-lg text-[#f1f3f4]">
              Ve inmuebles, agenda visitas, negocia o publica el tuyo, todo
              desde tu cuenta, sin presiones.
            </p>
            <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
              <Link href="/acceso" className={buttonVariants()}>
                Empezar ahora
              </Link>
              <Link
                href="/acceso?modo=login"
                className={buttonVariants({ variant: "outline" })}
              >
                Ya tengo cuenta
              </Link>
            </div>
          </div>
        </section>

        {/* Buscador que sobresale del héroe */}
        <HomeSearch />
      </Container>

      {/* Por qué Serrano */}
      <Container className="mt-20">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <Eyebrow>Por qué Serrano</Eyebrow>
            <h2 className="max-w-[900px] text-[clamp(26px,3.2vw,36px)] leading-[1.15]">
              No decidimos por ti: tú haces todo el proceso, a tu ritmo.
            </h2>
            <p className="max-w-[760px] text-lg">
              Con tu cuenta ves los inmuebles, agendas visitas, negocias y
              publicas el tuyo. Sin formularios sueltos y sin esperar una
              llamada.
            </p>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-7">
              {stats.map(([n, l]) => (
                <div key={l}>
                  <dt className="font-heading text-5xl leading-none font-semibold text-foreground">
                    {n}
                  </dt>
                  <dd className="mt-1.5 text-muted-foreground">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div data-foto className="relative h-[480px] overflow-hidden rounded-xl">
            <Image
              src="/fotos/equipo-serrano.webp"
              alt="Equipo de asesores de Serrano Inmobiliaria"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[center_20%]"
            />
          </div>
        </div>
      </Container>

      {/* Cómo funciona */}
      <Container className="mt-20">
        <section
          className={cn(
            "on-dark rounded-2xl px-6 py-12 text-white md:px-14 md:pb-16",
            darkGradient
          )}
        >
          <SectionHead
            tone="dark"
            eyebrow="Cómo funciona"
            title="Tres pasos, todo desde tu cuenta"
            action={
              <Link
                href="/acceso"
                className={buttonVariants({ variant: "outline" })}
              >
                Inicia sesión o regístrate
              </Link>
            }
          />
          <ol className="grid gap-8 md:grid-cols-3">
            {steps.map(([n, t, d], i) => (
              <li
                key={n}
                className={cn(
                  "flex flex-col gap-2.5 border-t-4 pt-6",
                  i === 2 ? "border-silver" : "border-white"
                )}
              >
                <span className="font-heading text-[29px] leading-none text-silver">
                  {n}
                </span>
                <h3 className="text-2xl text-white">{t}</h3>
                <p className="text-[#d5d9dd]">{d}</p>
              </li>
            ))}
          </ol>
        </section>
      </Container>

      {/* Proyectos */}
      <Container className="mt-20">
        <SectionHead
          eyebrow="Proyectos de constructoras"
          title="Inmuebles nuevos, directamente desde el proyecto"
          text="Conoce los planos, precios y fechas de entrega, agenda tu visita y negocia desde tu cuenta."
          action={
            <Link
              href="/proyectos"
              className={buttonVariants({ variant: "outline" })}
            >
              Ver todos los proyectos
            </Link>
          }
        />
        <Carousel label="Proyectos de constructoras">
          {projects.map((p) => (
            <ProjectCard key={p.id} p={p} imageHeight={300} />
          ))}
        </Carousel>
      </Container>

      {/* Crédito */}
      <Container className="mt-20">
        <section
          className={cn(
            "on-dark grid items-center gap-10 rounded-2xl p-8 text-white md:p-14 lg:grid-cols-[1.1fr_1fr] lg:gap-12",
            darkGradient
          )}
        >
          <div className="flex flex-col items-start gap-5">
            <Eyebrow className="text-[#e3e6e9]">Créditos</Eyebrow>
            <h2 className="text-[clamp(26px,3.1vw,36px)] leading-[1.15] text-white">
              Tu crédito, 100 % desde tu cuenta
            </h2>
            <p className="max-w-[560px] text-lg text-[#e4e7ea]">
              Simula tu cuota, sube tus documentos y sigue el estado de tu
              solicitud en un solo lugar, sin filas y a tu ritmo.
            </p>
            <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
              <Link href="/acceso?modo=login" className={buttonVariants()}>
                Simular mi crédito
              </Link>
              <Link
                href="/financiacion"
                className={buttonVariants({ variant: "outline" })}
              >
                Conocer los créditos
              </Link>
            </div>
          </div>
          <ol className="flex flex-col gap-5">
            {creditSteps.map(([n, t, d]) => (
              <li
                key={n}
                className="flex items-start gap-4 rounded-xl border border-white/30 bg-white/5 px-6 py-5"
              >
                <span
                  aria-hidden
                  className="flex size-10 flex-none items-center justify-center rounded-full bg-white font-bold text-primary"
                >
                  {n}
                </span>
                <div>
                  <b className="block text-lg text-white">{t}</b>
                  <p className="mt-1 text-[#e4e7ea]">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </Container>

      {/* Seguros */}
      <Container className="mt-20">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div data-foto className="relative h-[480px] overflow-hidden rounded-xl">
            <Image
              src="/fotos/familia-seguros.jpg"
              alt="Familia sonriendo bajo un techo de cartón entre cajas de mudanza"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[60%_40%]"
            />
          </div>
          <div className="flex flex-col gap-6">
            <Eyebrow>Seguros</Eyebrow>
            <h2 className="max-w-[900px] text-[clamp(26px,3.2vw,36px)] leading-[1.15]">
              Protege tu inmueble desde el primer día
            </h2>
            <p className="max-w-[760px] text-lg">
              Elige el seguro para tu inmueble, contrátalo desde tu cuenta y
              descarga tu póliza cuando la necesites.
            </p>
            <ul className="flex flex-col gap-3">
              {insurancePoints.map(([t, d]) => (
                <li
                  key={t}
                  className="flex items-center gap-3 rounded-lg border border-border px-4 py-3.5"
                >
                  <span
                    aria-hidden
                    className="flex size-8 flex-none items-center justify-center rounded-full bg-primary text-primary-foreground"
                  >
                    <Check className="size-4" strokeWidth={3} />
                  </span>
                  <div>
                    <b className="block">{t}</b>
                    <p className="text-sm text-muted-foreground">{d}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
              <Link href="/acceso?modo=login" className={buttonVariants()}>
                Cotizar mi seguro
              </Link>
              <Link
                href="/proteccion"
                className={buttonVariants({ variant: "outline" })}
              >
                Ver coberturas
              </Link>
            </div>
          </div>
        </div>
      </Container>

      {/* Ventas */}
      <Container className="mt-20">
        <SectionHead
          eyebrow="Inmuebles disponibles"
          title="Mira lo que hay para ti"
          text="Puedes explorar sin cuenta. Para agendar una visita o negociar, inicia sesión."
          action={
            <Link
              href="/ventas"
              className={buttonVariants({ variant: "outline" })}
            >
              Ver todos los inmuebles
            </Link>
          }
        />
        <Carousel label="Inmuebles disponibles">
          {properties.map((p) => (
            <PropertyCard key={p.id} p={p} imageHeight={300} precioPrimero />
          ))}
        </Carousel>
      </Container>

      {/* Preguntas frecuentes */}
      <Container className="mt-20">
        <SectionHead eyebrow="Ayuda" title="Preguntas frecuentes" />
        <Faq items={faq} sueltas />
      </Container>
    </>
  )
}
