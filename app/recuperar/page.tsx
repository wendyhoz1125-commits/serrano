import type { Metadata } from "next"

import { RecuperarRedirect } from "@/components/site/recuperar-redirect"

export const metadata: Metadata = { title: "Recuperar contraseña" }

export default function Page() {
  return <RecuperarRedirect />
}
