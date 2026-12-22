import Image from "next/image"

import Link from "@/components/site/link"

import { BackLink, Banner, Note, PageHead } from "@/components/platform/parts"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

/* Datos de demostración: las entidades y sus requisitos reales los entrega Serrano. */
const base = [
  "Cédula de ciudadanía",
  "Certificado laboral o de ingresos",
  "Extractos bancarios recientes",
]

const tipos = [
  {
    tag: "Más común",
    titulo: "Crédito hipotecario",
    texto:
      "Para comprar vivienda nueva o usada. El mismo inmueble queda como garantía.",
    entidades: [
      {
        nombre: "Bancolombia",
        requisitos: [
          ...base,
          "Declaración de renta, si la presentas",
          "Cuota inicial del 30 %",
        ],
      },
      {
        nombre: "Davivienda",
        requisitos: [
          ...base,
          "Declaración de renta, si la presentas",
          "Cuota inicial del 30 %",
        ],
      },
      {
        nombre: "Banco de Bogotá",
        requisitos: [...base, "Cuota inicial del 30 %"],
      },
    ],
  },
  {
    tag: "Alternativa",
    titulo: "Leasing habitacional",
    texto:
      "Pagas un canon mensual y, al terminar el contrato, puedes quedarte con el inmueble.",
    entidades: [
      {
        nombre: "Bancolombia",
        requisitos: [
          ...base,
          "Declaración de renta, si la presentas",
          "Aporte inicial del 20 %",
        ],
      },
      {
        nombre: "Davivienda",
        requisitos: [...base, "Aporte inicial del 20 %"],
      },
    ],
  },
  {
    tag: "Flexible",
    titulo: "Crédito de libre inversión",
    texto:
      "Para usar el dinero en lo que necesites, sin justificar el destino.",
    entidades: [
      { nombre: "Banco de Bogotá", requisitos: base },
      {
        nombre: "Davivienda",
        requisitos: [...base, "Antigüedad laboral mínima de 6 meses"],
      },
    ],
  },
]

/* Logo de la entidad: cuando el archivo exista en public/bancos/<slug>.png se muestra; mientras tanto, la inicial. */
const logos = new Set<string>(["bancolombia", "davivienda", "banco-de-bogota"])
const slug = (n: string) =>
  n
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")

function LogoBanco({ nombre }: { nombre: string }) {
  const s = slug(nombre)
  return (
    <span className="flex h-14 w-28 flex-none items-center justify-center overflow-hidden rounded-lg border border-border bg-white">
      {logos.has(s) ? (
        <Image
          src={`/bancos/${s}.png`}
          alt={`Logo de ${nombre}`}
          width={96}
          height={40}
          className="max-h-10 w-auto max-w-[88px] object-contain"
        />
      ) : (
        <b aria-hidden className="text-xl text-muted-foreground">
          {nombre[0]}
        </b>
      )}
    </span>
  )
}

export function CreditOptions() {
  return (
    <>
      <PageHead
        title="Opciones de crédito"
        subtitle="Conoce los tipos de crédito y qué pide cada entidad."
        actions={
          <BackLink href="/plataforma/creditos">Mis solicitudes</BackLink>
        }
      />
      <Banner
        title="No tienes que escoger el banco ahora"
        action={
          <Link href="/financiacion#cotizador" className={buttonVariants()}>
            Simular mi crédito
          </Link>
        }
      >
        Haces una sola solicitud: tu asesor te trae opciones de varias entidades
        y tú eliges.
      </Banner>
      <div className="flex flex-col gap-8">
        {tipos.map((t) => (
          <section key={t.titulo} className="flex flex-col gap-4">
            <div className="flex flex-col items-start gap-1.5">
              <Badge variant="secondary">{t.tag}</Badge>
              <h2 className="text-[24px]">{t.titulo}</h2>
              <p>{t.texto}</p>
            </div>
            <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
              {t.entidades.map((e) => (
                <Card key={e.nombre} className="gap-4">
                  <div className="flex items-center gap-3">
                    <LogoBanco nombre={e.nombre} />
                    <div className="min-w-0">
                      <span className="text-sm text-muted-foreground">
                        Entidad
                      </span>
                      <h3 className="text-xl">{e.nombre}</h3>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <b>Requisitos</b>
                    <ul className="flex flex-col">
                      {e.requisitos.map((r) => (
                        <li
                          key={r}
                          className="border-t border-border py-2 first:border-t-0"
                        >
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </div>
      <Note title="Pueden variar según tu situación">
        La entidad confirma los requisitos exactos al estudiar tu solicitud.
      </Note>
    </>
  )
}
