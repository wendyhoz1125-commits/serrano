import type { Metadata } from "next"
import { Suspense } from "react"

import { AccessRedirect } from "@/components/site/access-redirect"

export const metadata: Metadata = { title: "Crear cuenta o iniciar sesión" }

/** El acceso es una ventana modal sobre la portada: esta dirección solo la abre (enlaces antiguos y de correos). */
export default function Page() {
  return (
    <Suspense>
      <AccessRedirect />
    </Suspense>
  )
}
