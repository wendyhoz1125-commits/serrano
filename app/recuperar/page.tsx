import type { Metadata } from "next"

import { RecoverRequest } from "@/components/site/recover-flow"

export const metadata: Metadata = { title: "Recuperar contraseña" }

export default function Page() {
  return <RecoverRequest />
}
