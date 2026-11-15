import type { Metadata } from "next"

import { SeguroList } from "@/components/platform/seguro-list"

export const metadata: Metadata = { title: "Mis seguros" }

export default function Page() {
  return <SeguroList />
}
