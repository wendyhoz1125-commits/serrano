import type { Metadata } from "next"

import { HelpCenter } from "@/components/site/help-center"

export const metadata: Metadata = { title: "Ayuda" }

export default function Page() {
  return <HelpCenter />
}
