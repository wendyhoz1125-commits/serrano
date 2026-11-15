import Link from "next/link"

import { Container, Eyebrow } from "@/components/site/blocks"
import { cn } from "@/lib/utils"
import { documentos, type Documento } from "@/lib/legal"

export function LegalDocument({ doc }: { doc: Documento }) {
  return (
    <Container className="py-14 md:py-20">
      <div className="mx-auto grid max-w-[1040px] gap-10 lg:grid-cols-[240px_1fr] lg:gap-14">
        <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
          <nav aria-label="Documentos legales" className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
            {documentos.map((d) => (
              <Link
                key={d.slug}
                href={`/${d.slug}/`}
                aria-current={d.slug === doc.slug ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted",
                  d.slug === doc.slug && "bg-accent text-foreground"
                )}
              >
                {d.corto}
              </Link>
            ))}
          </nav>
          <nav aria-label="En este documento" className="hidden flex-col gap-1 border-l border-border pl-4 text-sm lg:flex">
            {doc.secciones.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} className="py-1 text-muted-foreground hover:text-foreground">
                {i + 1}. {s.titulo}
              </a>
            ))}
          </nav>
        </aside>
        <article className="flex max-w-[720px] flex-col gap-8">
          <header className="flex flex-col gap-3">
            <Eyebrow>Legal</Eyebrow>
            <h1 className="text-[clamp(28px,3.4vw,40px)] leading-[1.1]">{doc.titulo}</h1>
            <p className="text-lg">{doc.intro}</p>
            <p className="text-sm text-muted-foreground">
              Última actualización: {doc.actualizado}. Texto en revisión por el área jurídica.
            </p>
          </header>
          {doc.secciones.map((s, i) => (
            <section key={s.id} id={s.id} className="flex scroll-mt-24 flex-col gap-2 border-t border-border pt-6">
              <h2 className="text-2xl">{i + 1}. {s.titulo}</h2>
              {s.parrafos.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </Container>
  )
}
