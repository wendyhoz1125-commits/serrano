import type { Metadata } from "next"

import { LegalDocument } from "@/components/site/legal-document"
import { terminos } from "@/lib/legal"

export const metadata: Metadata = { title: terminos.titulo }

export default function Page() {
  return <LegalDocument doc={terminos} />
}
