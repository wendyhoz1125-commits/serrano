import type { Metadata } from "next"

import { HomeSwitch } from "@/components/platform/home-switch"

export const metadata: Metadata = { title: "Inicio" }

export default function Page() {
  return <HomeSwitch />
}
