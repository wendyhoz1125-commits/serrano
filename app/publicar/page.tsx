import type { Metadata } from "next"
import { Suspense } from "react"

import { PlataformaRedirect } from "@/components/site/plataforma-redirect"

export const metadata: Metadata = { title: "Publicar inmueble" }

/** Dirección antigua: se publica desde la plataforma. */
export default function Page() {
  return (
    <Suspense>
      <PlataformaRedirect a="/plataforma/publicar" />
    </Suspense>
  )
}
