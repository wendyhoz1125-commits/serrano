"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useEffect } from "react"

/**
 * Direcciones anteriores a la plataforma (/cuenta y /publicar): llevan a su lugar actual.
 * Sin sesión, la plataforma pide iniciarla y después sigue.
 */
export function PlataformaRedirect({
  a,
  vender = a,
}: {
  a: string
  /** Destino con `?modo=vender`, si es otro. */
  vender?: string
}) {
  const router = useRouter()
  const destino = useSearchParams().get("modo") === "vender" ? vender : a
  useEffect(() => router.replace(destino), [router, destino])
  return null
}
