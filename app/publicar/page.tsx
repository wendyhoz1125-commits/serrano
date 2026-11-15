import type { Metadata } from "next"

import { PublishWizard } from "@/components/site/publish-wizard"

export const metadata: Metadata = { title: "Publicar inmueble" }

export default function Page() {
  return <PublishWizard />
}
