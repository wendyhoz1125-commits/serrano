"use client"

import { useRouter } from "next/navigation"

import { conIdentidad } from "@/components/site/access-modal"
import { Button } from "@/components/ui/button"
import { guardarMarca } from "@/lib/avance"

/** Botón que lleva a la firma: antes exige la identidad vigente. */
export function BotonFirma({
  href,
  marca,
  children,
}: {
  href: string
  /** Marca que deja constancia de la firma. */
  marca?: string
  children: React.ReactNode
}) {
  const router = useRouter()
  return (
    <Button
      onClick={() =>
        conIdentidad(() => {
          if (marca) guardarMarca(marca)
          router.push(href)
        })
      }
    >
      {children}
    </Button>
  )
}
