"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useEffect } from "react"

/** /acceso?modo=…&volver=… → portada con la ventana de acceso abierta. */
export function AccessRedirect() {
  const router = useRouter()
  const params = useSearchParams()
  const modo = params.get("modo") === "login" ? "login" : "registro"
  const volver = params.get("volver")
  useEffect(() => {
    const q = new URLSearchParams({ acceso: modo })
    if (volver) q.set("volver", volver)
    router.replace(`/?${q.toString()}`)
  }, [router, modo, volver])
  return null
}
