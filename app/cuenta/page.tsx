import type { Metadata } from "next"
import { Suspense } from "react"

import { AccountPanel } from "@/components/site/account-panel"

export const metadata: Metadata = { title: "Mi cuenta" }

export default function Page() {
  return (
    <Suspense>
      <AccountPanel />
    </Suspense>
  )
}
