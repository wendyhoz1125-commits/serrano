"use client"

import { useRouter } from "next/navigation"

import { conIdentidad } from "@/components/site/access-modal"
import { Button } from "@/components/ui/button"

/** Botón que lleva a la firma: antes exige la identidad vigente. */
export function BotonFirma({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  const router = useRouter()
  return (
    <Button onClick={() => conIdentidad(() => router.push(href))}>
      {children}
    </Button>
  )
}
