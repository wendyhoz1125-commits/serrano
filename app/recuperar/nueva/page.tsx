import type { Metadata } from "next"
import { Suspense } from "react"

import { RecoverNew } from "@/components/site/recover-flow"

export const metadata: Metadata = { title: "Crear contraseña nueva" }

export default function Page() {
  return (
    <Suspense>
      <RecoverNew />
    </Suspense>
  )
}
