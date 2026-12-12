import Image from "next/image"
import Link from "next/link"

import { CheckList, Eyebrow } from "@/components/site/blocks"

export type AuthCopy = {
  eyebrow: string
  title: string
  text: string
  items: string[]
}

/** Estructura de las pantallas de cuenta: panel oscuro (solo escritorio) y el formulario. */
export function AuthShell({
  copy,
  back,
  children,
}: {
  copy: AuthCopy
  back: { href: string; label: string }
  children: React.ReactNode
}) {
  return (
    <div className="grid min-h-dvh w-full gap-0 lg:grid-cols-2">
      <aside className="on-dark relative hidden flex-col justify-between gap-10 overflow-hidden p-10 text-white lg:sticky lg:top-0 lg:flex lg:h-screen xl:p-14">
        {/* El panel es sticky en escritorio; la foto necesita un padre absolute para llenarlo. */}
        <div aria-hidden className="absolute inset-0">
          <Image
            src="/fotos/hero-torres.jpg"
            alt=""
            fill
            priority
            sizes="50vw"
            className="object-cover contrast-[1.05] grayscale"
          />
        </div>
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,12,13,0.78)_0%,rgba(26,28,30,0.72)_55%,rgba(11,12,13,0.88)_100%)]"
        />
        <Link
          href="/"
          aria-label="Serrano Inmobiliaria, inicio"
          className="relative w-fit"
        >
          <Image
            src="/brand/logo-serrano-inmobiliaria.png"
            alt="Serrano Inmobiliaria"
            width={157}
            height={60}
            className="h-[60px] w-auto brightness-0 invert"
          />
        </Link>
        <div className="relative flex flex-col gap-6">
          <Eyebrow className="text-[#e3e6e9]">{copy.eyebrow}</Eyebrow>
          <h1 className="text-[clamp(28px,3.4vw,40px)] leading-[1.1] text-white">
            {copy.title}
          </h1>
          <p className="max-w-[520px] text-lg text-[#e4e7ea]">{copy.text}</p>
          <CheckList
            items={copy.items}
            markClassName="text-white"
            className="max-w-[520px] text-[#f1f3f4]"
          />
        </div>
      </aside>

      <section className="relative flex flex-col justify-center px-6 py-14 md:px-14 md:py-12">
        <Link
          href={back.href}
          className="fixed top-4 left-6 z-50 text-muted-foreground hover:text-foreground md:left-14 lg:left-[calc(50%+3.5rem)]"
        >
          {back.label}
        </Link>
        <div className="mx-auto flex w-full max-w-[480px] flex-col gap-6">
          {children}
        </div>
      </section>
    </div>
  )
}
