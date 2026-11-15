import Link from "@/components/site/link"

import { Container, Eyebrow } from "@/components/site/blocks"
import { buttonVariants } from "@/components/ui/button"

/** Pantalla pendiente: se construye en la siguiente entrega. */
export function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <Container className="flex min-h-[50vh] flex-col items-start justify-center gap-5 py-20">
      <Eyebrow>Próximamente</Eyebrow>
      <h1 className="text-[clamp(29px,3.6vw,38px)]">{title}</h1>
      <p className="max-w-[560px] text-lg">{text}</p>
      <Link href="/" className={buttonVariants()}>
        Volver al inicio
      </Link>
    </Container>
  )
}
