import { Container, darkGradient, Eyebrow } from "@/components/site/blocks"
import { cn } from "@/lib/utils"

/* Marco de los cotizadores de Seguros y Créditos: preguntas a la izquierda y resultado a la derecha. */

export function Cotizador({
  titulo,
  texto,
  children,
  resultado,
}: {
  titulo: string
  texto: string
  children: React.ReactNode
  resultado: React.ReactNode
}) {
  return (
    <Container className="mt-20">
      <section
        id="cotizador"
        aria-label={titulo}
        className={cn(
          "rounded-2xl p-5 text-white sm:p-8 md:p-10",
          darkGradient
        )}
      >
        <div className="on-dark mb-6 flex flex-col gap-1.5">
          <Eyebrow className="text-[#e3e6e9]">Cotizador</Eyebrow>
          <h2 className="text-[clamp(24px,2.6vw,28px)] text-white">{titulo}</h2>
          <p className="text-[#d5d9dd]">{texto}</p>
        </div>
        <div className="grid items-start gap-x-7 gap-y-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="on-dark flex min-w-0 flex-col gap-5">{children}</div>
          <div
            aria-live="polite"
            className="flex flex-col gap-3 rounded-xl bg-white p-5 text-[#1a1c1e]"
          >
            {resultado}
          </div>
        </div>
      </section>
    </Container>
  )
}

export function Pregunta({
  titulo,
  children,
}: {
  titulo: string
  children: React.ReactNode
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2.5 font-semibold text-white">{titulo}</legend>
      {children}
    </fieldset>
  )
}
