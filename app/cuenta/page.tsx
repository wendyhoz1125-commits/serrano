import type { Metadata } from "next"
import { Suspense } from "react"

import { PlataformaRedirect } from "@/components/site/plataforma-redirect"

export const metadata: Metadata = { title: "Mi cuenta" }

/** Dirección antigua: la cuenta está en la plataforma. */
export default function Page() {
  return (
    <Suspense>
      <PlataformaRedirect a="/plataforma" vender="/plataforma/vender" />
    </Suspense>
  )
}
