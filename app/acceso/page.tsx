import type { Metadata } from "next"
import { Suspense } from "react"

import { AccessForm } from "@/components/site/access-form"

export const metadata: Metadata = { title: "Crear cuenta o iniciar sesión" }

export default function Page() {
  return (
    <Suspense>
      <AccessForm />
    </Suspense>
  )
}
