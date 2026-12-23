import type { Metadata } from "next"

import { RecuperarRedirect } from "@/components/site/recuperar-redirect"

export const metadata: Metadata = { title: "Contraseña actualizada" }

export default function Page() {
  return <RecuperarRedirect />
}
