"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Suspense, useEffect } from "react"

/** /recuperar… → portada con la ventana de recuperar la contraseña en ese paso (enlaces de los correos). */
export function RecuperarRedirect() {
  return (
    <Suspense>
      <Redirige />
    </Suspense>
  )
}

function Redirige() {
  const router = useRouter()
  const ruta = usePathname()
  const codigo = useSearchParams().get("codigo")
  useEffect(() => {
    const destino =
      ruta + (codigo ? `?codigo=${encodeURIComponent(codigo)}` : "")
    router.replace(`/?recuperar=${encodeURIComponent(destino)}`)
  }, [router, ruta, codigo])
  return null
}
