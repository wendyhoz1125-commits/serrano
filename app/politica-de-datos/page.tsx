import type { Metadata } from "next"

import { LegalDocument } from "@/components/site/legal-document"
import { politica } from "@/lib/legal"

export const metadata: Metadata = { title: politica.titulo }

export default function Page() {
  return <LegalDocument doc={politica} />
}
