import type { Metadata } from "next"

import { PlatformShell } from "@/components/platform/shell"

export const metadata: Metadata = {
  title: { default: "Mi plataforma", template: "%s · Serrano Inmobiliaria" },
  robots: { index: false },
}

export default function PlataformaLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <PlatformShell>{children}</PlatformShell>
}
