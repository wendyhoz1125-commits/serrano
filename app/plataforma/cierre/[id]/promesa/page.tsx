import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { SignDocument } from "@/components/platform/sign-document"
import { getCierre, idsConCierre } from "@/lib/cierre"

export const metadata: Metadata = { title: "Firmar la promesa" }

export function generateStaticParams() {
  return idsConCierre.map((id) => ({ id }))
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const c = getCierre(id)
  if (!c) notFound()
  return <SignDocument tipo="promesa" c={c} />
}
