import Image from "next/image"
import Link from "@/components/site/link"

import {
  AccountBand,
  CheckList,
  Container,
  darkGradient,
  Eyebrow,
  SectionHead,
} from "@/components/site/blocks"
import { Faq } from "@/components/site/faq"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type ServiceOption = {
  tag: string
  title: string
  text: string
  points: string[]
  cta: string
  /** Destino del botón (por defecto, crear cuenta). */
  href?: string
  /** Destino del botón dentro de la plataforma (sesión iniciada). */
  hrefPlataforma?: string
}

/** Página de servicio (Financiación / Protección): héroe, opciones, pasos, lista y preguntas. */
export function ServicePage({
  eyebrow,
  title,
  text,
  primary,
  image,
  optionsHead,
  options,
  stepsHead,
  steps,
  listHead,
  listText,
  list,
  listCta,
  listImage,
  faq,
  cierre,
  nota,
  trasOpciones,
  trasLista,
}: {
  eyebrow: string
  title: string
  text: string
  primary: string
  /** Foto de fondo del héroe (opcional). */
  image?: { src: string; position?: string }
  optionsHead: [string, string, string]
  options: ServiceOption[]
  stepsHead: [string, string]
  steps: [string, string][]
  listHead: [string, string]
  listText: string
  list: string[]
  listCta: string
  listImage: { src: string; alt: string; position?: string }
  faq: [string, string][]
  /** Franja final: título y texto propios de la página. */
  cierre: [string, string]
  /** Aclaración bajo la franja final. */
  nota: string
  trasOpciones?: React.ReactNode
  trasLista?: React.ReactNode
}) {
  return (
    <>
      <Container className="pt-6">
        <section
          className={cn(
            "on-dark relative isolate flex flex-col items-start gap-6 overflow-hidden rounded-2xl px-6 py-16 text-white md:px-16 md:py-20",
            darkGradient
          )}
        >
          {image && (
            <>
              <Image
                src={image.src}
                alt=""
                fill
                priority
                sizes="100vw"
                style={{ objectPosition: image.position ?? "center" }}
                className="hero-bg -z-10 object-cover grayscale"
              />
              <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(26_28_30/0.95)_0%,rgb(26_28_30/0.85)_45%,rgb(26_28_30/0.3)_100%)]" />
            </>
          )}
          <Eyebrow className="text-[#e3e6e9]">{eyebrow}</Eyebrow>
          <h1 className="max-w-[820px] text-[clamp(29px,4vw,46px)] leading-[1.1] text-white">
            {title}
          </h1>
          <p className="max-w-[640px] text-lg text-[#f1f3f4]">{text}</p>
          <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
            <Link href="/acceso" className={buttonVariants()}>
              {primary}
            </Link>
            <Link
              href="/acceso?modo=login"
              className={buttonVariants({ variant: "outline" })}
            >
              Ya tengo cuenta
            </Link>
          </div>
        </section>
      </Container>

      <Container className="mt-20">
        <SectionHead
          eyebrow={optionsHead[0]}
          title={optionsHead[1]}
          text={optionsHead[2]}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {options.map((o, i) => (
            <article
              key={o.title}
              className="flex flex-col items-start gap-4 rounded-xl border border-border bg-card p-7"
            >
              <Badge variant={(["brand", "secondary", "success"] as const)[i % 3]}>
                {o.tag}
              </Badge>
              <h3 className="text-2xl">{o.title}</h3>
              <p>{o.text}</p>
              <CheckList items={o.points} />
              <Link
                href={o.href ?? "/acceso"}
                hrefPlataforma={o.hrefPlataforma}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "mt-auto w-full"
                )}
              >
                {o.cta}
              </Link>
            </article>
          ))}
        </div>
      </Container>

      {trasOpciones}

      <Container className="mt-20">
        <section
          className={cn(
            "on-dark rounded-2xl px-6 py-12 text-white md:px-14 md:pb-16",
            darkGradient
          )}
        >
          <SectionHead
            tone="dark"
            eyebrow={stepsHead[0]}
            title={stepsHead[1]}
            action={
              <Link href="/acceso" className={buttonVariants({ variant: "link" })}>
                Inicia sesión o regístrate →
              </Link>
            }
          />
          <ol className="grid gap-8 md:grid-cols-3">
            {steps.map(([t, d], i) => (
              <li
                key={t}
                className={cn(
                  "flex flex-col gap-2.5 border-t-4 pt-6",
                  i === 2 ? "border-silver" : "border-white"
                )}
              >
                <span className="font-heading text-[29px] leading-none text-silver">
                  {i + 1}
                </span>
                <h3 className="text-2xl text-white">{t}</h3>
                <p className="text-[#d5d9dd]">{d}</p>
              </li>
            ))}
          </ol>
        </section>
      </Container>

      <Container className="mt-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div data-foto className="relative h-[320px] overflow-hidden rounded-xl lg:h-[480px]">
            <Image
              src={listImage.src}
              alt={listImage.alt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              style={{ objectPosition: listImage.position ?? "center" }}
              className="object-cover"
            />
          </div>
          <div className="flex flex-col items-start gap-5">
            <Eyebrow>{listHead[0]}</Eyebrow>
            <h2 className="text-[clamp(24px,3.1vw,33px)]">{listHead[1]}</h2>
            <p>{listText}</p>
            <CheckList items={list} />
            <Link href="/acceso" className={buttonVariants()}>
              {listCta}
            </Link>
          </div>
        </div>
      </Container>

      {trasLista}

      <Container className="mt-20">
        <SectionHead eyebrow="Preguntas frecuentes" title="Resolvemos tus dudas" />
        <Faq items={faq} sueltas />
      </Container>

      <Container className="mt-20 mb-20 flex flex-col gap-4">
        <AccountBand title={cierre[0]} text={cierre[1]} />
        <p className="text-sm text-muted-foreground">{nota}</p>
      </Container>
    </>
  )
}
