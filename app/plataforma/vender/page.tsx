import type { Metadata } from "next"
import Link from "@/components/site/link"
import { ChevronDown } from "lucide-react"

import { MisPublicaciones } from "@/components/platform/mis-publicaciones"
import { PageHead } from "@/components/platform/parts"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Mis inmuebles y proyectos" }

export default function Page() {
  return (
    <>
      <PageHead
        title="Mis inmuebles y proyectos"
        subtitle="Todo lo que publicas y las ofertas que recibes, en un solo lugar."
        actions={
          <details data-autoclose className="group/pub relative max-sm:w-full">
            <summary
              aria-haspopup="menu"
              className={cn(
                buttonVariants(),
                "cursor-pointer list-none max-sm:w-full [&::-webkit-details-marker]:hidden"
              )}
            >
              Publicar
              <ChevronDown aria-hidden className="size-4" />
            </summary>
            <div
              role="menu"
              className="absolute top-full right-0 z-30 mt-2 flex w-[220px] max-w-[calc(100vw-40px)] flex-col gap-0.5 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 max-sm:w-full"
            >
              {[
                ["Publicar inmueble", "/plataforma/publicar"],
                ["Publicar proyecto", "/plataforma/publicar/proyecto"],
              ].map(([t, href]) => (
                <Link
                  key={t}
                  href={href}
                  role="menuitem"
                  className="flex min-h-8 items-center rounded-md px-2 text-sm hover:bg-accent"
                >
                  {t}
                </Link>
              ))}
            </div>
          </details>
        }
      />
      <MisPublicaciones />
    </>
  )
}
