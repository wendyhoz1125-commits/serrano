import type { Metadata } from "next"
import Link from "@/components/site/link"

import { ComprasProyecto } from "@/components/platform/compras-proyecto"
import { MisOfertasLista } from "@/components/platform/mis-ofertas-lista"
import { ComoFunciona, PageHead } from "@/components/platform/parts"
import { buttonVariants } from "@/components/ui/button"
import { NOMBRES_ETAPAS } from "@/lib/etapas"

export const metadata: Metadata = { title: "Mis ofertas" }

export default function Page() {
  return (
    <>
      <PageHead
        title="Mis ofertas"
        subtitle="Las ofertas que has hecho y cómo van."
        actions={
          <Link
            href="/ventas"
            className={buttonVariants({ variant: "outline" })}
          >
            Explorar inmuebles
          </Link>
        }
      />
      <ComprasProyecto />

      <h2 className="text-2xl">Mis ofertas por usados</h2>
      <ComoFunciona pasos={NOMBRES_ETAPAS} />

      <MisOfertasLista />
    </>
  )
}
