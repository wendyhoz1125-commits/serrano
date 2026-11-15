"use client"

import Link from "@/components/site/link"
import { Search, X } from "lucide-react"
import { useRef, useState } from "react"

import { Container, Eyebrow, SectionHead } from "@/components/site/blocks"
import { Faq } from "@/components/site/faq"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const temas = [
  [
    "Empieza aquí",
    "Mi cuenta",
    "Crea tu cuenta, inicia sesión y elige si quieres comprar, vender o ambas.",
  ],
  ["Ventas", "Comprar un inmueble", "Busca, agenda visitas y haz tu oferta."],
  [
    "Ventas",
    "Vender mi inmueble",
    "Registra tus datos, sube las fotos o agenda la sesión fotográfica.",
  ],
  [
    "Proyectos",
    "Proyectos de constructoras",
    "Conoce los inmuebles nuevos, sus planos, precios y fechas de entrega.",
  ],
  [
    "Financiación",
    "Créditos",
    "Solicita tu crédito, sube tus documentos y sigue el estado en línea.",
  ],
  [
    "Protección",
    "Seguros",
    "Elige y contrata el seguro de tu inmueble, y descarga tu póliza.",
  ],
]

/** Palabra con la que "Ver temas" busca cada tema. */
const palabrasTema = [
  "cuenta",
  "comprar",
  "vender",
  "proyectos",
  "crédito",
  "seguro",
]

const variantes = [
  "brand",
  "secondary",
  "secondary",
  "success",
  "info",
  "info",
] as const

const preguntas: [string, string][] = [
  [
    "¿Necesito una cuenta para usar la plataforma?",
    "Puedes explorar los inmuebles sin cuenta. Para agendar visitas, negociar, solicitar un crédito o contratar un seguro, necesitas crear tu cuenta o iniciar sesión.",
  ],
  [
    "¿Puedo comprar y vender con la misma cuenta?",
    "Sí. Creas tu cuenta una sola vez y desde ella eliges si quieres comprar, vender o ambas.",
  ],
  [
    "¿Cómo agendo una visita a un inmueble?",
    "Inicia sesión, entra al inmueble que te interesa y elige el día y la hora que prefieras.",
  ],
  [
    "¿Cómo publico mi inmueble?",
    "Desde tu cuenta registras los datos de tu inmueble y subes tus fotos, o agendas una sesión fotográfica para que un fotógrafo las tome por ti.",
  ],
  [
    "¿Cómo solicito un crédito?",
    "En la sección Financiación, desde tu cuenta, solicitas tu crédito y subes tus documentos. Ves el estado de tu solicitud en línea.",
  ],
  [
    "¿Dónde veo mi póliza de seguro?",
    "En tu cuenta, en la sección Protección. Puedes descargarla y revisar tus pagos cuando quieras.",
  ],
]

/** Minúsculas y sin tildes: "crédito" se encuentra escribiendo "credito". */
const limpia = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")

/** Una búsqueda acierta si todas sus palabras aparecen en el texto (en cualquier orden). */
function coincide(texto: string, palabras: string[]) {
  const t = limpia(texto)
  return palabras.every((p) => t.includes(p))
}

export function HelpCenter() {
  const [q, setQ] = useState("")
  const resultados = useRef<HTMLDivElement>(null)
  const palabras = limpia(q).split(/\s+/).filter(Boolean)
  const buscando = palabras.length > 0

  const filtradas = buscando
    ? preguntas.filter(([a, b]) => coincide(a + " " + b, palabras))
    : preguntas
  const temasFiltrados = buscando
    ? temas.filter(([tag, t, d]) => coincide(`${tag} ${t} ${d}`, palabras))
    : temas

  function ver(texto: string) {
    setQ(texto)
    requestAnimationFrame(() =>
      resultados.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    )
  }

  return (
    <>
      <Container className="pt-10">
        <Eyebrow>Centro de ayuda</Eyebrow>
        <h1 className="mt-2 text-[clamp(29px,4vw,45px)]">
          ¿En qué podemos ayudarte?
        </h1>
        <p className="mt-3 max-w-[640px] text-lg">
          Encuentra respuestas rápidas sobre tu cuenta, tus compras, tus ventas,
          créditos y seguros.
        </p>
        <form
          role="search"
          aria-label="Buscar en la ayuda"
          onSubmit={(e) => {
            e.preventDefault()
            ver(q)
          }}
          className="mt-6 flex max-w-[640px] gap-3"
        >
          <div className="relative flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            />
            <Input
              type="search"
              aria-label="Busca tu duda"
              placeholder="Busca tu duda"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pr-10 pl-10 [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button
                type="button"
                aria-label="Borrar la búsqueda"
                onClick={() => setQ("")}
                className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md hover:bg-accent"
              >
                <X aria-hidden className="size-4" />
              </button>
            )}
          </div>
          <Button type="submit">Buscar</Button>
        </form>
      </Container>

      {/* Con una búsqueda activa, los resultados van justo debajo del buscador. */}
      <div ref={resultados} className="scroll-mt-6" />
      {buscando && (
        <Container className="mt-12">
          <SectionHead
            eyebrow="Resultados"
            title={`${filtradas.length + temasFiltrados.length} ${filtradas.length + temasFiltrados.length === 1 ? "resultado" : "resultados"} para “${q.trim()}”`}
            text={
              filtradas.length + temasFiltrados.length === 0
                ? undefined
                : `${temasFiltrados.length} temas y ${filtradas.length} preguntas.`
            }
          />
          {temasFiltrados.length > 0 && (
            <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {temasFiltrados.map(([tag, t, d]) => (
                <article
                  key={t}
                  className="flex flex-col items-start gap-2 rounded-xl border border-border bg-card p-6"
                >
                  <Badge
                    variant={variantes[temas.findIndex((x) => x[1] === t)]}
                  >
                    {tag}
                  </Badge>
                  <h3 className="text-xl">{t}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
          )}
          {filtradas.length > 0 && (
            <Faq key={limpia(q)} items={filtradas} abiertas />
          )}
          {filtradas.length + temasFiltrados.length === 0 && (
            <div
              className="flex flex-col items-start gap-3 rounded-xl border border-border p-6"
              role="status"
            >
              <p>
                No encontramos respuestas. Prueba con otras palabras o
                escríbenos.
              </p>
              <Button variant="outline" onClick={() => setQ("")}>
                Ver todos los temas
              </Button>
            </div>
          )}
        </Container>
      )}

      {!buscando && (
        <>
          <Container className="mt-16">
            <SectionHead
              eyebrow="Temas de ayuda"
              title="Elige el tema que necesitas"
              text="Todo se resuelve desde tu cuenta, a tu ritmo."
            />
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {temas.map(([tag, t, d], i) => (
                <article
                  key={t}
                  className="flex flex-col items-start gap-3 rounded-xl border border-border bg-card p-7"
                >
                  <Badge variant={variantes[i]}>{tag}</Badge>
                  <h3 className="text-2xl">{t}</h3>
                  <p>{d}</p>
                  <button
                    type="button"
                    onClick={() => ver(palabrasTema[i])}
                    className="mt-auto cursor-pointer font-semibold underline"
                  >
                    Ver temas
                  </button>
                </article>
              ))}
            </div>
          </Container>

          <Container className="mt-16">
            <SectionHead
              eyebrow="Preguntas frecuentes"
              title="Lo que más nos preguntan"
            />
            <Faq items={preguntas} />
          </Container>
        </>
      )}

      <Container className="mt-16 mb-20">
        <SectionHead
          eyebrow="¿No encuentras lo que buscas?"
          title="Escríbenos o llámanos"
        />
        <div className="grid gap-6 md:grid-cols-3">
          {[
            [
              "Llámanos",
              "Habla con nuestro equipo por teléfono.",
              "+57 322 202 3280",
              "tel:+573222023280",
            ],
            [
              "Escríbenos",
              "Cuéntanos tu duda por correo.",
              "contacto@serrano-inmobiliaria.com",
              "mailto:contacto@serrano-inmobiliaria.com",
            ],
            [
              "Visítanos",
              "Nuestra oficina está en Bucaramanga.",
              "Carrera 29 #45-45, Bucaramanga, Santander",
              "",
            ],
          ].map(([t, d, v, href]) => (
            <div
              key={t}
              className="flex flex-col items-start gap-2 rounded-xl bg-accent p-7"
            >
              <h3 className="text-xl">{t}</h3>
              <p>{d}</p>
              {href ? (
                <Link
                  href={href}
                  className={buttonVariants({
                    variant: "outline",
                    className: "bg-transparent hover:bg-foreground/5",
                  })}
                >
                  {v}
                </Link>
              ) : (
                <b>{v}</b>
              )}
            </div>
          ))}
        </div>
      </Container>
    </>
  )
}
