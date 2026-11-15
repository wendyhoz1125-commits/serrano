import type { Metadata } from "next"

import { NotificationCenter } from "@/components/platform/notifications"

export const metadata: Metadata = { title: "Notificaciones" }

export default function Page() {
  return <NotificationCenter />
}
