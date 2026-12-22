import type { Metadata } from "next"

import { MisPublicaciones } from "@/components/platform/mis-publicaciones"
import { PageHead } from "@/components/platform/parts"
import { PublicarMenu } from "@/components/platform/publicar-menu"

export const metadata: Metadata = { title: "Mis inmuebles y proyectos" }

export default function Page() {
  return (
    <>
      <PageHead
        title="Mis inmuebles y proyectos"
        subtitle="Todo lo que publicas y las ofertas que recibes, en un solo lugar."
        actions={<PublicarMenu />}
      />
      <MisPublicaciones />
    </>
  )
}
